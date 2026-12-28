import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { localPayload } from './local'

const payload=await localPayload()
const origin=process.argv.includes('--preview') ? 'http://127.0.0.1:3101' : 'http://127.0.0.1:3100'
const slug='test-'+randomUUID()
let id:number|undefined
const publicData=async()=> (await payload.find({
  collection:'products',where:{slug:{equals:slug}},depth:0,overrideAccess:false,draft:false,
})).docs
const visible=async()=> (await payload.find({
  collection:'products',where:{and:[{slug:{equals:slug}},{featureRank:{greater_than:0}}]},
  depth:0,overrideAccess:false,draft:false
})).docs
async function checkPages(amount:number,regular?:number){
  if (!process.argv.includes('--http')) return
  const expected=amount.toLocaleString('sr-Latn-RS')+' RSD'
  for (const route of ['/', '/noz/'+slug, '/kategorije/'+categorySlug]) {
    const response=await fetch(origin+route)
    assert.equal(response.status,200)
    const html=(await response.text()).split('<script>self.__next_f')[0]
    assert(html.includes('Test čuvanja cene') && html.includes(expected),route+' nema ažurnu cenu.')
    if (regular) {
      assert(html.includes('>'+expected+'</ins>'),route)
      assert(html.includes('>'+regular.toLocaleString('sr-Latn-RS')+' RSD</del>'),route)
    }
    if (route === '/noz/' + slug) {
      assert(html.includes('class="model-gallery"') && html.includes('class="model-buy"'))
      assert(html.includes('data-available="true"'))
      assert(!html.includes('href="' + route + '"'), 'Preporuke ne smeju sadržati trenutni proizvod.')
    }
  }
  console.log('HTTP OK: početna, proizvod i kategorija, '+expected)
}
let categorySlug=''
try {
  const category=(await payload.find({collection:'categories',limit:1})).docs[0]
  const [photo, extra]=(await payload.find({collection:'media',limit:2})).docs
  const user=(await payload.find({collection:'users',limit:1})).docs[0]
  assert(category && photo && user,'Pokreni npm run seed pre testa.')
  categorySlug=category.slug
  const draft=await payload.create({collection:'products',user,overrideAccess:false,draft:true,data:{
    title:'Test čuvanja cene',slug,price:9800,featureRank:1,image:photo.id,
    categories:[category.id],gallery:extra ? [extra.id] : [],sku:slug,description:'Isključivo za lokalnu proveru',_status:'draft',
  }})
  id=draft.id
  assert.equal((await publicData()).length,0,'Nacrt ne sme biti javan')
  const url = origin+'/noz/' + slug
  if (process.argv.includes('--http')) {
    const response = await fetch(url)
    assert.equal(response.status,404,'Nacrt ima javnu stranicu.')
    await response.text()
  }
  await payload.update({collection:'products',user,overrideAccess:false,id,data:{_status:'published'}})
  assert.equal((await visible())[0]?.price,9800)
  await checkPages(9800)
  await payload.update({collection:'products',user,overrideAccess:false,id,data:{price:10500,_status:'published'}})
  assert.equal((await visible())[0]?.price,10500)
  await checkPages(10500)
  const publish = (data:{salePrice?:number|null,price?:number}) =>
    payload.update({collection:'products',user,overrideAccess:false,id:draft.id,data:{...data,_status:'published'}})
  for (const salePrice of [-1,0,9500.5,10500,11000]) {
    await assert.rejects(publish({salePrice}),{name:'ValidationError'})
  }
  await publish({salePrice:8900})
  await assert.rejects(publish({price:8900}),{name:'ValidationError'})
  assert.equal((await visible())[0]?.price,10500)
  assert.equal((await visible())[0]?.salePrice,8900)
  await checkPages(8900,10500)
  await publish({salePrice:null})
  assert.equal((await visible())[0]?.salePrice,null)
  await checkPages(10500)
  await payload.update({collection:'products',user,overrideAccess:false,id,data:{featureRank:null,_status:'published'}})
  assert.equal((await visible()).length,0)
  const [product]=await publicData()
  assert.equal(product.price,10500)
  assert.deepEqual(product.categories,[category.id])
  if (process.argv.includes('--http')) {
    await payload.update({collection:'products',user,overrideAccess:false,id,data:{available:false,_status:'published'}})
    const response = await fetch(url)
    assert.equal(response.status,200)
    const html = (await response.text()).split('<script>self.__next_f')[0]
    assert(html.includes('data-available="false"') && html.includes('Trenutno nedostupno'))
    assert(!html.includes('Dodaj u korpu, Test čuvanja cene'))
    if (extra) assert(html.includes('aria-label="Fotografija 2"'))
    console.log('HTTP OK: nacrt 404, galerija, preporuke i nedostupan proizvod.')
  }
  console.log('OK: nacrt, objava, promena cene, uklanjanje sa početne, kategorija.')
} finally {
  if (id) await payload.delete({collection:'products',id})
  await payload.destroy()
}
// This is a one-shot CLI check. All writes and cleanup have completed.
process.exit(0)
