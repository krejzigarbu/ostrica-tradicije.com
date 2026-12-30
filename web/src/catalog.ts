import { cache } from 'react'
import { getPayload, type Where } from 'payload'
import config from '@payload-config'
import type { Media, Product } from './payload-types'
import type { CatalogOptions } from './catalog-options'
import { prices } from './commerce/pricing'

const client = cache(() => getPayload({config}))
export const contact = cache(async () => {
  const db = await client()
  return db.findGlobal({slug:'contact', depth:1, overrideAccess:false})
})
const publicQuery = {overrideAccess:false, draft:false, depth:1} as const
const visible:Where = { _status:{equals:'published'} }

export async function directory() {
  const db = await client()
  const fields = { ...publicQuery, depth: 0, pagination: false, where: visible,
    select: { title: true, slug: true } } as const
  const [models, posts] = await Promise.all([
    db.find({ ...fields, collection: 'products', sort: 'title' }),
    db.find({ ...fields, collection: 'posts', sort: '-createdAt' }),
  ])
  return {
    models: models.docs.map(({ title, slug }) => ({ title, href: '/noz/' + slug })),
    posts: posts.docs.map(({ title, slug }) => ({ title, href: '/blog/' + slug })),
  }
}

function image(media:number | Media) {
  return typeof media==='object' && media?.url
    ? {src:media.url,alt:media.alt,width:media.width,height:media.height} : null
}
function model(p:Product){
  return { id:p.id,slug:p.slug,title:p.title,...prices(p),image:image(p.image),available:p.available!==false,
    categories:p.categories.flatMap(c=>typeof c==='object'&& c ? [{id:c.id,slug:c.slug,title:c.title}]:[]),
    rank:p.featureRank,description:p.description,sku:p.sku,
    gallery:(p.gallery??[]).map(image),seoTitle:p.seoTitle,seoDescription:p.seoDescription }
}
export type Item = ReturnType<typeof model>
export type Photo = ReturnType<typeof image>
export type Favorite = Pick<Item,'id'|'title'|'slug'|'image'>
export async function favoriteProducts(ids:number[]):Promise<Favorite[]> {
  const db = await client()
  const {docs} = await db.find({...publicQuery,collection:'products',pagination:false,
    where:{and:[visible,{id:{in:ids}}]},select:{title:true,slug:true,image:true}})
  return docs.map(({id,title,slug,image:media})=>({id,title,slug,image:image(media)}))
}
export const products = cache(async()=>{
  const db=await client()
  const result=await db.find({...publicQuery,collection:'products',where:visible,limit:24,sort:'-updatedAt'})
  return result.docs.map(model)
})
export const featured = cache(async()=>{
  const db=await client()
  const result=await db.find({...publicQuery,collection:'products',sort:['featureRank','title','id'],limit:3,
    where:{and:[visible,{featureRank:{greater_than:0}}]}})
  return result.docs.map(model)
})
export const product = cache(async(slug:string)=>{
  const db=await client()
  const result=await db.find({...publicQuery,collection:'products',limit:1,where:{and:[visible,{slug:{equals:slug}}]}})
  const p = result.docs[0]
  return p ? {...model(p), questions:(p.questions || []).filter(q => q.question?.trim() && q.answer?.trim())} : null
})
export async function relatedProducts(item: Item) {
  const db = await client()
  const ids = item.categories.map(c => c.id)
  const find = async (excluded: number[], limit: number, sameCategory: boolean) => {
    const and: Where[] = [visible, {id: {not_in: excluded}}, {available: {equals: true}}]
    if (sameCategory) and.push({categories: {in: ids}})
    const result = await db.find({...publicQuery, collection: 'products', where: {and}, limit, sort: ['-updatedAt', 'id']})
    return result.docs.map(model)
  }
  const similar = ids.length ? await find([item.id], 4, true) : []
  if (similar.length === 4) return similar
  return [...similar, ...await find([item.id, ...similar.map(p => p.id)], 4 - similar.length, false)]
}
export const categories = cache(async()=>{
  const db=await client()
  const result=await db.find({...publicQuery,collection:'categories',where:visible,pagination:false,sort:'id'})
  return result.docs.map(c=>({id:c.id,slug:c.slug,title:c.title,image:image(c.image),description:c.description,
    seoTitle:c.seoTitle,seoDescription:c.seoDescription}))
})
// Load photos and summaries only for the guides displayed on this page.
async function guides(where:Where,limit:number,sort:string[]) {
  const db=await client()
  const result=await db.find({...publicQuery,collection:'posts',where:{and:[visible,where]},limit,sort,
    select:{slug:true,title:true,image:true,topic:true,summary:true}})
  return result.docs.map(p=>({
    id:p.id,slug:p.slug,title:p.title,image:image(p.image),topic:p.topic?.trim() || 'Iz beležnice',
    summary:p.summary?.trim(),
  }))
}
export type Guide = Awaited<ReturnType<typeof guides>>[number]
export async function articles(exclude?:string) {
  return guides(exclude?{slug:{not_equals:exclude}}:{},2,['featureRank','-createdAt','-id'])
}
export const guidePage = cache(async(topic:string,page:number)=>{
  const db=await client()
  const sort=['-createdAt','-id']
  const {docs}=await db.find({...publicQuery,collection:'posts',where:visible,depth:0,pagination:false,sort,
    select:{topic:true,featureRank:true}})
  const all=docs.map(p=>({id:p.id,topic:p.topic?.trim() || 'Iz beležnice',rank:p.featureRank}))
  const topics=Array.from(new Set(all.map(p=>p.topic))).sort(alphabet.compare)
  const selected=topic ? all.filter(p=>p.topic===topic) : all
  const featured=all.filter(p=>p.rank!=null).sort((a,b)=>Number(a.rank)-Number(b.rank)).slice(0,3)
  const size=9
  const rows=selected.slice((page-1)*size,page*size)
  const lead=topic || page!==1 ? [] : featured.length ? featured : all.slice(0,1)
  const ids=[...new Set([...rows,...lead].map(p=>p.id))]
  const items=ids.length ? await guides({id:{in:ids}},ids.length,sort) : []
  const byId=new Map(items.map(p=>[p.id,p]))
  return {
    topics,items:rows.flatMap(p=>byId.get(p.id) ?? []),pages:Math.ceil(selected.length/size),
    slides:lead.flatMap(p=>byId.get(p.id) ?? []),
  }
})
export const article = cache(async(slug:string)=>{
  const db=await client()
  const result=await db.find({...publicQuery,collection:'posts',limit:1,where:{and:[visible,{slug:{equals:slug}}]}})
  const p=result.docs[0]
  if (!p) return null
  const ids=(p.relatedProducts || []).flatMap(item=>typeof item==='number' ? [item] : item ? [item.id] : [])
  const related=ids.length ? (await db.find({...publicQuery,collection:'products',pagination:false,
    where:{and:[visible,{id:{in:ids}}]}})).docs : []
  const sections=(p.sections || []).map(s=>({...s,photo:s.photo ? image(s.photo) : null}))
  const words=[p.body,...sections.map(s=>s.text)].join(' ').trim().split(/\s+/).length
  return {...p,image:image(p.image),sections,minutes:Math.max(1,Math.ceil(words/200)),
    relatedProducts:related.sort((a,b)=>ids.indexOf(a.id)-ids.indexOf(b.id)).map(model)}
})
const normalize = (text:string) => text.toLowerCase().replaceAll('đ','dj').normalize('NFD').replace(/[\u0300-\u036f]/g,'')
const alphabet = new Intl.Collator('sr-Latn', { numeric:true })
export const pageSize = 12

export async function listing(options: CatalogOptions, category?: number) {
  const db = await client()
  // Build counts and sort from the same small projection. Only fetch photos for the current page.
  const {docs} = await db.find({
    ...publicQuery, collection:'products', where:visible, depth:0, pagination:false,
    select:{ title:true, sku:true, categories:true, price:true, salePrice:true, available:true, featureRank:true, createdAt:true },
  })
  const terms = normalize(options.q).split(/\s+/)
  const counts = new Map<number,number>()
  let ceiling = 1000
  const matches = docs.map(p => ({...p, ...prices(p)})).filter(p => {
    ceiling = Math.max(ceiling, Math.ceil(p.price / 1000) * 1000)
    if (options.available && p.available === false) return false
    if (p.price < options.min || (options.max !== undefined && p.price > options.max)) return false
    const name = normalize(p.title + ' ' + p.sku)
    if (!terms.every(t => name.includes(t))) return false
    for (const id of p.categories) {
      if (typeof id === 'number') counts.set(id, (counts.get(id) || 0) + 1)
    }
    return true
  })
  const filtered = category ? matches.filter(p => p.categories.includes(category)) : matches
  filtered.sort((a,b) => {
    const recent = b.createdAt.localeCompare(a.createdAt) || b.id - a.id
    switch (options.order) {
      case 'najnovije': return recent
      case 'jeftinije': return a.price - b.price || a.id - b.id
      case 'skuplje': return b.price - a.price || a.id - b.id
      case 'naziv': return alphabet.compare(a.title,b.title) || a.id - b.id
      default: return (a.featureRank ?? Infinity) - (b.featureRank ?? Infinity) || recent
    }
  })
  const offset = (options.page - 1) * pageSize
  const ids = filtered.slice(offset,offset + pageSize).map(p => p.id)
  const records = ids.length ? (await db.find({
    ...publicQuery,collection:'products',where:{and:[visible,{id:{in:ids}}]},limit:pageSize,
  })).docs : []
  const items = records.sort((a,b) => ids.indexOf(a.id) - ids.indexOf(b.id)).map(model)
  return {items, total:filtered.length, pages:Math.ceil(filtered.length / pageSize), counts, all:matches.length, ceiling}
}
