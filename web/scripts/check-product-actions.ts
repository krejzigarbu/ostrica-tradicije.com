import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { localPayload } from './local'
import { applyChanges, type Change } from '../src/components/admin/product-changes'
import { saveSlider, sliderChoices } from '../src/components/admin/slider'
import { quote } from '../src/commerce/checkout'
import type { Product } from '../src/payload-types'

const db = await localPayload()
const user = {...(await db.find({collection:'users',limit:1})).docs[0],collection:'users' as const}
const ids:number[] = []
const publicList = () => db.find({collection:'products',overrideAccess:false,depth:0,where:{id:{in:ids}}})
const latest = (id:number) => db.findByID({collection:'products',id,depth:0,draft:true})
async function change(action:Change,...products:Product[]) {
  const result = await applyChanges(db,user,action,products)
  assert(result.docs,result.error)
  return result.docs
}
try {
  const image=(await db.find({collection:'media',limit:1})).docs[0].id
  const category=(await db.find({collection:'categories',limit:1})).docs[0].id
  for(const draft of [false,false,true]){
    const slug='akcija-'+randomUUID()
    const p=await db.create({collection:'products',depth:0,draft,data:{
      title:'Lokalna proba',sku:slug,slug,price:1200,description:'Prvobitni opis',image,categories:[category],
      _status:draft?'draft':'published',
    }})
    ids.push(p.id)
  }
  const [one,two,draft]=await Promise.all(ids.map(latest))
  assert.equal((await publicList()).totalDocs,2)
  const [hidden]=await change('hide',one)
  assert.equal((await publicList()).totalDocs,1)
  const choices = await sliderChoices(db)
  const ranked = choices.filter(p=>Number(p.featureRank)>0).map(p=>p.id)
  assert(!choices.some(p=>p.id===hidden.id || p.id===draft.id))
  assert((await saveSlider(db,user,ranked,[hidden.id])).error)
  assert((await saveSlider(db,user,ranked,[draft.id])).error)
  assert((await saveSlider(db,user,ranked,[two.id,two.id])).error)
  assert((await saveSlider(db,user,[two.id],[])).error)
  assert.equal((await quote(db,[{id:one.id,quantity:1}])).lines[0].available,false)
  assert((await applyChanges(db,user,'delete',[one,two])).error)
  assert((await latest(two.id)).id)
  const [shown]=await change('show',hidden)
  assert.equal(shown.hiddenFromStore,false)
  assert.equal((await publicList()).totalDocs,2)
  await change('disable',shown,two,draft)
  assert((await publicList()).docs.every(p=>p.available===false))
  assert.equal((await latest(draft.id))._status,'draft')
  await change('enable',...await Promise.all(ids.map(latest)))
  assert((await publicList()).docs.every(p=>p.available))
  await db.update({collection:'products',id:one.id,draft:true,data:{
    sku:one.sku,slug:one.slug,description:'Još nije objavljeno',price:5000,_status:'draft',
  }})
  await change('hide',await latest(one.id))
  assert.equal((await publicList()).totalDocs,1)
  await change('show',await latest(one.id))
  const publicItem=(await publicList()).docs.find(p=>p.id===one.id)
  assert.equal(publicItem?.description,'Prvobitni opis')
  assert.equal(publicItem?.price,1200)
  assert.equal((await latest(one.id)).description,'Još nije objavljeno')
  // Menjamo samo privremeni model ako postojeći redosled ne zahteva prebrojavanje.
  if (ranked.length<=3 && ranked.every((id,i)=>choices.find(p=>p.id===id)?.featureRank===i+1)) {
    await db.update({collection:'products',id:two.id,data:{slug:two.slug,sku:two.sku,featureRank:4,_status:'published'}})
    await db.update({collection:'products',id:two.id,draft:true,data:{
      slug:two.slug,sku:two.sku,description:'Tekst nacrta',_status:'draft',
    }})
    assert.equal((await saveSlider(db,user,[...ranked,two.id],ranked)).error,null)
    const publicTwo=(await publicList()).docs.find(p=>p.id===two.id)
    assert.equal(publicTwo?.featureRank,null)
    assert.equal(publicTwo?.description,'Prvobitni opis')
    assert.equal((await latest(two.id)).description,'Tekst nacrta')
    assert.equal((await latest(two.id)).featureRank,null)
  }
  await change('delete',...await Promise.all(ids.map(latest)))
  assert.equal((await publicList()).totalDocs,0)
  assert.equal((await db.find({collection:'products',draft:true,where:{id:{in:ids}}})).totalDocs,0)
  console.log('OK: dostupnost, skrivanje, korpa, slajder, nacrti, zastarele izmene i brisanje.')
} finally {
  if (ids.length) await db.delete({collection:'products',where:{id:{in:ids}}})
  await db.destroy()
}
process.exit(0)
