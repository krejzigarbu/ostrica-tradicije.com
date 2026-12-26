import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { localPayload } from './local'

const db=await localPayload()
const origin=process.env.SITE_URL || 'http://127.0.0.1:3100'
assert.match(origin,/^http:\/\/127\.0\.0\.1:\d+$/)
const slug='proba-'+randomUUID()
const route='/blog/'+slug
const topic='Tema '+slug.slice(0,18)
const filter='/blog?'+new URLSearchParams({tema:topic})
const posts:number[]=[]
let productID:number|undefined
async function page(path:string,status=200) {
  const res=await fetch(origin+path)
  const html=(await res.text()).replace(/<script\b[^>]*>[\s\S]*?<\/script>/g,'')
  assert.equal(res.status,status,path)
  return html
}
try {
  const user=(await db.find({collection:'users',limit:1})).docs[0]
  const [first,second]=(await db.find({collection:'products',depth:0,limit:2,where:{_status:{equals:'published'}}})).docs
  assert(user && first && second,'Potrebni su probni podaci.')
  const opts={collection:'posts',user,overrideAccess:false} as const
  const draft=await db.create({collection:'products',draft:true,data:{
    slug,sku:slug,title:'Skriveni model',categories:first.categories,image:first.image,
    price:999,description:'Probni proizvod',_status:'draft',
  }})
  productID=draft.id
  const data={title:'Probni vodič',slug,image:first.image,topic,body:'Prvi pasus.\n\nDrugi pasus.'}
  const post=await db.create({...opts,draft:true,data:{...data,_status:'draft'}})
  posts.push(post.id)
  await page(route,404)
  assert(!(await page('/blog')).includes(slug))
  await db.update({...opts,id:post.id,data:{
    _status:'published',summary:'Kratak opis vodiča',seoTitle:'Naslov za pretragu',
    sections:[{heading:'Probno poglavlje',text:'Tekst poglavlja',tip:'Primer saveta',photo:first.image,caption:'Potpis pod slikom'}],
    relatedProducts:[second.id,draft.id,first.id],
  }})
  const html=await page(route)
  for (const value of ['Naslov za pretragu','Kratak opis vodiča','Probno poglavlje','Primer saveta','Potpis pod slikom',
    'Prvi pasus.</p><p>Drugi pasus.', 'rel="canonical" href="'+origin+route+'"','property="og:url" content="'+origin+route+'"']) {
    assert(html.includes(value),value)
  }
  assert(!html.includes('Skriveni model') && !html.includes('/noz/'+slug))
  const links=[...html.matchAll(/href="\/noz\/([^"]+)"/g)].map(m=>m[1])
  assert.deepEqual(links,[second.slug,first.slug])
  assert((await page(filter)).includes('href="'+route+'"'))
  await db.update({...opts,id:post.id,data:{_status:'published',relatedProducts:[],title:'Promenjen naslov'}})
  const edited=await page(route)
  assert(edited.includes('Promenjen naslov') && !edited.includes('id="modeli"'))
  for(let i=1;i<=9;i++){
    const added=await db.create({...opts,data:{...data,slug:slug+'-'+i,_status:'published'}})
    posts.push(added.id)
  }
  assert((await page(filter)).includes('strana=2'))
  assert((await page(filter+'&strana=2')).includes('href="'+route+'"'))
  await page(filter+'&strana=3',404)
  console.log('OK — nacrt, objava, poglavlja, SEO, redosled proizvoda, skriveni nacrt, izmena, teme i strane.')
} finally {
  try {
    for(const id of posts) await db.delete({collection:'posts',id})
    if(productID) await db.delete({collection:'products',id:productID})
  } finally { await db.destroy() }
}
process.exit(0)
