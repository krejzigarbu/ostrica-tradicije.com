import { notFound } from 'next/navigation'
import Link from 'next/link'
import { product, relatedProducts } from '@/catalog'
import { Cards } from '@/components/Store'
import { ProductGallery, ProductOrder } from '@/components/ProductDetails'
import { Icon, price } from '@/components/common'
import { freeAbove } from '@/commerce/model'
import { Answers, Breadcrumbs, StructuredData, seller } from '@/components/StructuredData'
import { snippet } from '@/seo'
import { absolute, origin } from '@/site'
import './product.css'

type Props={params:Promise<{slug:string}>}

export async function generateMetadata({params}:Props){
  const p = await product((await params).slug)
  if (!p) notFound()
  const {title,description} = snippet(p)
  const url = new URL('/noz/' + p.slug, origin)
  return {
    title:{absolute:title}, description, metadataBase: origin, alternates: {canonical: url},
    openGraph: {title, description, url, images: p.image ? [{url: p.image.src, alt: p.image.alt}] : []},
  }
}
export default async function Product({params}:Props){
  const p = await product((await params).slug)
  if (!p) notFound()
  const related = await relatedProducts(p)
  const [first, ...rest] = p.title.trim().split(/\s+/)
  const path = '/noz/' + p.slug
  return <>
    <StructuredData data={{
      '@type':'Product',name:p.title,sku:p.sku,description:p.description,url:absolute(path),
      image:[p.image,...p.gallery].flatMap(photo=>photo ? [absolute(photo.src)] : []),
      offers:{'@type':'Offer',price:p.price,priceCurrency:'RSD',url:absolute(path),seller,
        availability:'https://schema.org/'+(p.available?'InStock':'OutOfStock')},
    }}/>
    <Breadcrumbs items={[[ 'Proizvodi','/proizvodi' ],[p.title,path]]}/>
    <Answers items={p.questions}/>
    <div className="model-page" key={p.id}>
      <nav className="model-trail" aria-label="Putanja">
        <Link href="/">Početna</Link><Icon name="chevron"/>
        <Link href="/proizvodi">Proizvodi</Link><Icon name="chevron"/>
        <span aria-current="page">{p.title}</span>
      </nav>
      <div className="model-layout">
        <ProductGallery item={p}/>
        <section className="model-copy" aria-labelledby="model-name">
          <div className="model-meta">
            <div className="kicker"><b className="mark"/>
              {p.categories.length ? p.categories.map(c =>
                <Link href={'/kategorije/' + c.slug} key={c.slug}>{c.title}</Link>
              ) : 'Oštrica Tradicije'}
            </div>
            <span>Šifra {p.sku}</span>
          </div>
          <h1 id="model-name" className={p.title.length > 16 ? 'extended' : ''}>
            {first}{rest.length > 0 && <> <em>{rest.join(' ')}</em></>}
          </h1>
          <p className="model-description">{p.description}</p>
          <ProductOrder item={p}/>
          <div className="model-facts">
            {p.questions.map(({question,answer,id})=><details key={id} className="model-question">
              <summary>{question}<Icon name="plus"/></summary>
              <p>{answer}</p>
            </details>)}
            <details>
              <summary><Icon name="truck"/>Dostava<Icon name="plus"/></summary>
              <p>Pakete šaljemo kurirskom službom na adresu u Srbiji. Dostava je besplatna za porudžbine preko {price(freeAbove)}. <Link href="/dostava-i-placanje" className="underline">Dostava i plaćanje</Link></p>
            </details>
            <details>
              <summary><Icon name="cash"/>Plaćanje pouzećem<Icon name="plus"/></summary>
              <p>Porudžbinu plaćaš kuriru kada preuzmeš paket.</p>
            </details>
          </div>
        </section>
      </div>
    </div>
    {related.length > 0 && <section className="block model-related">
      <div className="sectionHead">
        <h2>Još iz ponude</h2>
        <Link href="/proizvodi" className="link">Svi proizvodi <Icon name="arrow"/></Link>
      </div>
      <Cards items={related}/>
    </section>}
  </>
}
