import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { sql } from '@payloadcms/db-postgres'
import { localPayload } from './local'
import { checkout, quote } from '../src/commerce/checkout'
import { mailEnabled, orderEmails, shopInbox } from '../src/commerce/order-email'
import { deliverMail, mailStatus, processMail, requeue, sendWithResend } from '../src/commerce/mail-queue'
import type { Preview } from '../src/commerce/model'

const db = await localPayload()
const key = randomUUID()
const customer = {name:'Probni Kupac',email:'proba@example.test',street:'Probna 1',city:'Probno mesto',
  postal:'11000',phone:'0600000000',note:'Ulaz <script> & 2'}
const reference = 'OT-'+key.slice(0,8).toUpperCase()
const noEmailKey = randomUUID()
const query = {collection:'orders',where:{requestKey:{in:[key,key+'-queue',noEmailKey]}}} as const
try {
  process.env.ORDER_EMAIL_MODE='resend'
  assert(!mailEnabled())
  const product = (await db.find({collection:'products',where:{slug:{equals:'crni-greben'}},limit:1})).docs[0]
  const items = [{id:product.id,quantity:2}]
  const cart = await quote(db,items)
  const body = {action:'order',items,customer,key,version:cart.version}
  await assert.rejects(checkout(db,{...body,customer:{...customer,email:'a,b@example.test'}}))
  await checkout(db,body)
  const order = (await db.find({...query})).docs[0]
  const previews = order.previews as Preview[]
  assert.equal(previews.length,2)
  assert.equal(previews[0].to,'ostricatradicije@gmail.com')
  assert.equal(previews[1].to,customer.email)
  assert(previews[0].html?.includes('&lt;script&gt; &amp; 2'))
  assert(previews[0].html?.includes('?order='+order.reference))
  for (const secret of [customer.name,customer.street,customer.phone,customer.note,'/admin/']) {
    assert(!(previews[1].text+previews[1].html).includes(secret))
  }
  assert(previews[1].html?.includes('/api/media/file/'))
  assert(previews[1].text.includes('Besplatna'))
  assert.deepEqual(await mailStatus(db,order.id),[])
  await checkout(db,{...body,key:noEmailKey,customer:{...customer,email:''}})
  const withoutEmail = await db.find({collection:'orders',where:{requestKey:{equals:noEmailKey}}})
  const single = withoutEmail.docs[0].previews as Preview[]
  assert.deepEqual(single.map(m=>m.to),[shopInbox])

  // Simulacija reda u lokalnoj bazi. Jedini transport u testu je funkcija bez mrežnih poziva.
  const messages = orderEmails(reference,cart,customer).map(m=>({...m,delivery:'resend' as const}))
  const {lines,total,subtotal,shipping,testRate} = cart
  const {id} = await db.create({collection:'orders',data:{
    ...customer,reference,requestKey:key+'-queue',signature:key,lines,total,subtotal,shipping,testRate,
    status:'received',payment:'pending',history:[],previews:messages,
  }})
  const status = async (slot:number)=>(await mailStatus(db,id)).find(j=>j.slot===slot)!
  assert.equal((await mailStatus(db,id)).length,2)
  assert.equal(await deliverMail(db,reference),0)
  const keys:string[] = []
  const run = ()=>processMail(db,2,async (message,token)=>{
    keys.push(token)
    return sendWithResend(message,token,'test',async (url,opts)=>{
      assert.equal(url,'https://api.resend.com/emails')
      assert.equal(new Headers(opts?.headers).get('Idempotency-Key'),token)
      const data = JSON.parse(String(opts?.body))
      assert.deepEqual(data.to,[message.to])
      assert.equal(data.reply_to,shopInbox)
      assert.equal(data.html,message.html)
      if (message.to===customer.email && keys.filter(k=>k===token).length===1) return new Response(null,{status:429})
      return Response.json({id:randomUUID()})
    })
  },reference)
  await Promise.all([run(),run()])
  assert.equal(keys.length,2)
  assert.equal(new Set(keys).size,2)
  assert.equal((await status(0)).state,'sent')
  assert.equal((await status(1)).state,'pending')
  assert.equal(await run(),0)
  const due = ()=>db.db.drizzle.execute(sql`UPDATE order_mail SET due_at=now() WHERE order_id=${id}`)
  await due()
  assert.equal(await run(),1)
  assert(keys.slice(0,2).includes(keys[2]))
  assert.equal((await status(1)).state,'sent')
  assert.equal((await status(1)).attempts,2)
  assert.deepEqual((await Promise.all([requeue(db,id,0,1),requeue(db,id,0,1)])).sort(),[false,true])
  await run()
  assert(!keys.slice(0,3).includes(keys[3]))
  assert(await requeue(db,id,1,1))
  for (let i=0;i<5;i++) {
    await due()
    await processMail(db,2,async ()=>{throw Error('Simuliran prekid')},reference)
  }
  assert.equal((await status(1)).state,'failed')
  assert.equal((await status(1)).attempts,5)
  assert(await requeue(db,id,1,2))
  await db.db.drizzle.execute(sql`UPDATE order_mail SET state='sending',started_at=now()-interval '25 hours'
    WHERE order_id=${id} AND slot=1`)
  await run()
  assert.equal(keys.length,4)
  assert.equal((await status(1)).state,'failed')
  console.log('OK — primaoci, HTML, privatnost, lokalna blokada, red, paralelna obrada, 429, ponavljanje, prekid i istek ključa.')
} finally {
  try {
    for (const order of (await db.find({...query})).docs) await db.delete({collection:'orders',id:order.id})
  } finally {await db.destroy()}
}
process.exit(0)
