import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { canIndex, domain, snippet, storeName } from '../src/seo'
import { localPayload } from './local'

const base = process.env.SITE_URL || 'http://127.0.0.1:3100'
assert.match(base,/^http:\/\/127\.0\.0\.1:\d+$/)
const production = 'https://' + domain
assert(canIndex(domain,production,'1'))
assert(!canIndex(domain,production,'1','1'))
assert(!canIndex('demo.vercel.app',production,'1'))
assert(!canIndex(domain,production,'0'))
assert(!canIndex(domain,base,'1'))
assert.equal(snippet({title:storeName}).title, storeName)
assert(snippet({title:'Proba',description:'Opis '.repeat(40)}).description.endsWith('…'))

async function read(path:string, status=200) {
  const res=await fetch(base+path)
  const html=await res.text()
  assert.equal(res.status,status,path)
  return html
}
function schemas(html:string) {
  return [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(m=>JSON.parse(m[1]))
}
const db=await localPayload()
const slug='seo-'+randomUUID()
const url='/noz/'+slug
let id:number | undefined
try {
  const home=await read('/')
  assert.match(home,/name="robots" content="noindex, nofollow"/)
  assert.equal(new URL(home.match(/rel="canonical" href="([^"]+)"/)?.[1] || '').href,base+'/')
  assert(home.includes('<title>Prodaja noževa u Srbiji | '+storeName+'</title>'))
  assert(schemas(home).some(s=>s['@type']==='Organization'))
  assert(!/sitemap:/i.test(await read('/robots.txt')))
  assert.match(await read('/porucivanje'),/name="robots" content="noindex/)
  const faq=schemas(await read('/cesta-pitanja')).find(s=>s['@type']==='FAQPage')
  assert(faq.mainEntity.length && !JSON.stringify(faq).includes('[prag]'))
  const category=(await db.find({collection:'categories',overrideAccess:false,depth:0,limit:1})).docs[0]
  const data={slug,sku:slug,title:'Probni model',description:'Provereni opis',categories:[category.id],
    image:category.image,price:10900,salePrice:8900,available:true,hiddenFromStore:false,
    seoTitle:'Probni model | '+storeName,questions:[{question:'Šta je u paketu?',answer:'Model </script> i futrola.'}]}
  const draft=await db.create({collection:'products',data:{...data,_status:'draft'},draft:true})
  id=draft.id
  assert(!(await read('/sitemap.xml')).includes(url))
  await read(url,404)
  await db.update({collection:'products',id,data:{...data,_status:'published'}})
  const xml=await read('/sitemap.xml')
  assert(xml.includes('<loc>'+base+url+'</loc>') && xml.includes('/kategorije/'+category.slug))
  assert(!/\/admin|\/porucivanje|\?q=/.test(xml))
  const html=await read(url)
  assert(html.includes('<title>'+data.seoTitle+'</title>'))
  assert(html.includes('rel="canonical" href="'+base+url+'"'))
  assert(html.includes('property="og:url" content="'+base+url+'"'))
  assert(html.includes('Model &lt;/script&gt; i futrola.'))
  const product=schemas(html).find(s=>s['@type']==='Product')
  assert.equal(product.offers.price,8900)
  assert.equal(product.offers.priceCurrency,'RSD')
  assert.equal(product.offers.availability,'https://schema.org/InStock')
  assert.equal(schemas(html).find(s=>s['@type']==='FAQPage').mainEntity[0].acceptedAnswer.text,data.questions[0].answer)
  await db.update({collection:'products',id,draft:true,data:{_status:'draft',questions:[{question:'Novi nacrt?',answer:slug+'-privatno'}]}})
  assert(!(await read(url)).includes(slug+'-privatno'))
  await db.update({collection:'products',id,data:{...data,questions:[],salePrice:null,available:false,_status:'published'}})
  const changed=schemas(await read(url))
  assert(!changed.some(s=>s['@type']==='FAQPage'))
  const offer=changed.find(s=>s['@type']==='Product').offers
  assert.equal(offer.price,10900)
  assert.equal(offer.availability,'https://schema.org/OutOfStock')
  await db.update({collection:'products',id,data:{hiddenFromStore:true,_status:'published'}})
  assert(!(await read('/sitemap.xml')).includes(url))
  await read(url,404)
  console.log('OK — mapa, indeksiranje, FAQ, canonical, strukturirani podaci, cena, dostupnost i vidljivost.')
} finally {
  if (id) await db.delete({collection:'products',id})
  await db.destroy()
}
process.exit(0)
