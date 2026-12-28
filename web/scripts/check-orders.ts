import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { setTimeout as delay } from 'node:timers/promises'
import { sql } from '@payloadcms/db-postgres'
import { localPayload } from './local'
import { delivery } from '../src/commerce/checkout'
import { saveOrder } from '../src/commerce/save-order'
import type { Order, User } from '../src/payload-types'

const db = await localPayload()
const origin = process.argv.includes('--preview') ? 'http://127.0.0.1:3101' : 'http://127.0.0.1:3100'
const key = randomUUID()
const customer = {name:'Probni Kupac',email:'proba@example.test',street:'Probna 1',city:'Probno mesto',postal:'11000',phone:'0600000000'}
async function request(body:unknown, code = 200) {
  const res = await fetch(origin+'/api/checkout',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})
  const result = await res.json()
  assert.equal(res.status,code,result.error || 'Neočekivan odgovor')
  return result
}
async function checkConcurrentEdits(order:Order) {
  const admins:User[] = [1,2].map(id=>({
    id, collection:'users', email:`admin${id}@example.test`, createdAt:order.createdAt, updatedAt:order.updatedAt,
  }))
  const base = {id:order.id,updatedAt:order.updatedAt}
  const edits = [
    {...base,status:'confirmed',payment:'paid',tracking:'TEST-1',internalNote:'Prva beleška'},
    {...base,status:'cancelled',payment:'pending',tracking:'TEST-2',internalNote:'Druga beleška'},
  ] as const
  // Drži red dok oba zahteva ne stignu do zaključavanja ili upisa.
  const {pending,overlap} = await db.db.drizzle.transaction(async tx=>{
    await tx.execute(sql`SELECT id FROM orders WHERE id = ${order.id} FOR UPDATE`)
    const pending = Promise.allSettled(edits.map((edit,i)=>saveOrder(db,admins[i],edit)))
    const deadline = Date.now()+5000
    while (Date.now()<deadline) {
      const locks = await tx.execute(sql`
        SELECT DISTINCT pid FROM pg_locks
        WHERE relation = 'orders'::regclass AND pid <> pg_backend_pid()
          AND mode IN ('RowShareLock','RowExclusiveLock')
      `)
      if (locks.rows.length>=2) return {pending,overlap:true}
      await delay(10)
    }
    return {pending,overlap:false}
  })
  const results = (await pending).map(result=>{
    if (result.status==='rejected') throw result.reason
    return result.value
  })
  assert(overlap,'Zahtevi se nisu preklopili.')
  assert.equal(results.filter(r=>r.doc).length,1)
  const winner = results.findIndex(r=>r.doc)
  const other = 1-winner
  assert.match(results[other].error || '',/Porudžbina je izmenjena/)
  const saved = await db.findByID({collection:'orders',id:order.id})
  assert.equal(saved.updatedAt,results[winner].doc?.updatedAt)
  assert.notEqual(saved.updatedAt,order.updatedAt)
  for (const field of ['status','payment','tracking','internalNote'] as const) {
    assert.equal(saved[field],edits[winner][field])
  }
  assert(Array.isArray(saved.history) && Array.isArray(order.history))
  assert.deepEqual(saved.history.slice(0,-1),order.history)
  assert.partialDeepStrictEqual(saved.history.at(-1),{
    actor:admins[winner].email,status:saved.status,payment:saved.payment,tracking:saved.tracking,
  })

  const retry = await saveOrder(db,admins[other],{
    ...edits[winner],updatedAt:saved.updatedAt,internalNote:'Dopuna posle osvežavanja',
  })
  assert(retry.doc && Array.isArray(retry.doc.history))
  assert.deepEqual(retry.doc.history.slice(0,-1),saved.history)
  assert.partialDeepStrictEqual(retry.doc.history.at(-1),{actor:admins[other].email})

  // Verzija mora napredovati i ako sat servera zaostaje za poslednjim upisom.
  const future = new Date(Date.now()+60000).toISOString()
  await db.db.drizzle.execute(sql`UPDATE orders SET updated_at = ${future} WHERE id = ${order.id}`)
  const edit = {...edits[winner],updatedAt:future,internalNote:'Provera verzije'}
  const advanced = await saveOrder(db,admins[winner],edit)
  assert(advanced.doc && advanced.doc.updatedAt>future)
  assert.equal((await db.findByID({collection:'orders',id:order.id})).updatedAt,advanced.doc.updatedAt)
  assert.match((await saveOrder(db,admins[other],edit)).error || '',/Porudžbina je izmenjena/)
}

let id:number|undefined
try {
  const photo = (await db.find({collection:'media',limit:1})).docs[0]
  const category = (await db.find({collection:'categories',where:{_status:{equals:'published'}},limit:1})).docs[0]
  const p = await db.create({collection:'products',draft:true,data:{
    title:'Proba poručivanja',slug:'test-'+key,sku:'test-'+key,price:9999,categories:[category.id],
    description:'Samo za lokalnu proveru',image:photo.id,available:true,_status:'draft',
  }})
  id = p.id
  const items = [{id,quantity:1}]
  const get = async()=>(await request({items,action:'quote'})).quote
  const change = async(price:number,available=true)=>db.update({collection:'products',id:p.id,data:{price,available,_status:'published'}})
  const draft = await get()
  assert.equal(draft.lines[0].available,false)
  assert.equal(draft.lines[0].price,0)
  for (const invalid of [[],[{id,quantity:0}],[{id,quantity:-1}],[{id,quantity:1.5}],[...items,...items]]) {
    await request({action:'quote',items:invalid},400)
  }
  await change(9999)
  const first = await get()
  assert(first.shipping > 0)
  assert.equal(first.total,9999+delivery(9999).shipping)
  const setSale = (salePrice:number|null)=>db.update({collection:'products',id:p.id,
    data:{price:12100,salePrice,available:true,_status:'published'}})
  await setSale(10000)
  const body = {action:'order',items,customer,key,version:first.version,total:1,shipping:0,status:'delivered'}
  const stale = await request(body,409)
  assert(stale.changed && stale.quote.shipping > 0)
  assert.equal(stale.quote.subtotal,10000)
  assert.equal(stale.quote.lines[0].regularPrice,12100)
  await setSale(null)
  const ended = await request({...body,version:stale.quote.version},409)
  assert.equal(ended.quote.subtotal,12100)
  assert.equal(ended.quote.shipping,0)
  assert.equal(ended.quote.lines[0].regularPrice,undefined)
  await change(10001)
  assert.equal((await get()).shipping,0)
  await change(10001,false)
  await request(body,409)
  await setSale(10000)
  const updated = await get()
  body.version = updated.version
  await request({...body,customer:{...customer,phone:'xyz'}},400)
  const [a,b] = await Promise.all([request(body),request(body)])
  assert(a.receipt.reference && a.receipt.reference===b.receipt.reference)
  assert.equal(a.receipt.total,10000+updated.shipping)
  assert(!JSON.stringify(a).includes(customer.name))
  await request({...body,customer:{...customer,name:'Drugi kupac'}},400)
  await setSale(null)
  assert.deepEqual(await request(body),a)
  const result = await db.find({collection:'orders',where:{requestKey:{equals:key}},limit:2})
  assert.equal(result.totalDocs,1)
  const order = result.docs[0]
  assert.equal(order.status,'received')
  assert.equal(order.payment,'pending')
  assert.equal(order.total,updated.total)
  assert.equal(order.subtotal,10000)
  assert.equal((order.lines as {price:number}[])[0].price,10000)
  assert.equal((order.previews as unknown[]).length,2)
  for (const path of ['/api/orders','/api/orders/'+order.id]) {
    const res = await fetch(origin+path)
    assert([401,403,404].includes(res.status))
    assert(!(await res.text()).includes(customer.name))
  }
  await checkConcurrentEdits(order)
  console.log('OK — nacrt, količine, prag dostave, promena cene, dostupnost, dva istovremena zahteva, istorijska cena, pregledi poruka, pristup, sukob izmena i istorija.')
} finally {
  try {
    const orders = await db.find({collection:'orders',where:{requestKey:{equals:key}},limit:2})
    for (const order of orders.docs) await db.delete({collection:'orders',id:order.id})
    if (id) await db.delete({collection:'products',id})
  } finally {await db.destroy()}
}
process.exit(0)
