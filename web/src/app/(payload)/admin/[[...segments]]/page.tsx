import config from '@payload-config'
import { RootPage, generatePageMetadata } from '@payloadcms/next/views'
import { importMap } from '../importMap'
import { headers } from 'next/headers'
import { getPayload } from 'payload'
import { Catalog } from '@/components/admin/Catalog'
import { OrderDesk } from '@/components/admin/OrderDesk'
import { HomeSlider } from '@/components/admin/HomeSlider'
import { sliderChoices } from '@/components/admin/slider'
import { indexingEnabled } from '@/site'

type Args = {
  params: Promise<{ segments: string[] }>
  searchParams: Promise<Record<string, string | string[]>>
}
export const generateMetadata = ({ params, searchParams }: Args) =>
  generatePageMetadata({ config, params, searchParams })

export default async function Page({ params, searchParams }: Args) {
  const path = (await params).segments?.join('/') || ''
  if (['', 'seo', 'naslovna', 'collections/products', 'collections/categories', 'collections/orders'].includes(path)) {
    const payload = await getPayload({ config })
    const { user } = await payload.auth({ headers: await headers() })
    if (user?.collection === 'users') {
      if (path === 'naslovna') {
        const [choices, received] = await Promise.all([
          sliderChoices(payload),
          payload.count({collection:'orders',user,overrideAccess:false,where:{status:{equals:'received'}}}),
        ])
        return <HomeSlider choices={choices} received={received.totalDocs}/>
      }
      if (path === 'collections/orders') {
        const {order} = await searchParams
        const reference = typeof order==='string' && /^OT-[A-F0-9]{8}$/.test(order) ? order : ''
        return <OrderDesk key={reference} reference={reference}/>
      }
      const options = { user, overrideAccess: false, depth: 0, pagination: false } as const
      const [products, categories, photos, received, published] = await Promise.all([
        payload.find({ ...options, collection: 'products', draft: true, sort: '-updatedAt' }),
        payload.find({ ...options, collection: 'categories', draft: true, sort: 'title' }),
        payload.find({ ...options, collection: 'media', sort: '-createdAt' }),
        payload.count({collection:'orders',user,overrideAccess:false,where:{status:{equals:'received'}}}),
        payload.find({...options,collection:'products',draft:false,where:{_status:{equals:'published'}},
          select:{available:true,hiddenFromStore:true}}),
      ])
      const query = await searchParams
      return <Catalog key={path} categoryView={path === 'collections/categories'}
        seoView={path === 'seo'} indexing={path === 'seo' && await indexingEnabled()}
        products={products.docs} categories={categories.docs} publishedProducts={published.docs}
        photos={photos.docs.map(({ id, alt, url }) => ({ id, alt, url }))}
        initialCategory={Number(query.category) || 0} received={received.totalDocs} />
    }
  }
  return RootPage({ config, params, searchParams, importMap })
}
