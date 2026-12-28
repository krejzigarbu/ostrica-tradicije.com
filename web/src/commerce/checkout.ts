import { createHash, randomUUID } from 'node:crypto'
import type { Payload } from 'payload'
import type { CartItem, Customer, Quote } from './model'
import { orderEmails } from './order-email'
import { freeAbove, validPhone } from './model'
import { prices } from './pricing'

export class InputError extends Error {}
const hash = (value:unknown) => createHash('sha256').update(JSON.stringify(value)).digest('hex')
export function cartItems(value:unknown): CartItem[] {
  if (!Array.isArray(value) || !value.length || value.length > 500) throw new InputError('Proveri sadržaj korpe.')
  const ids = new Set<number>()
  return value.map(line => {
    if (!Number.isSafeInteger(line?.id) || line.id < 1 || line.id > 2147483647 || ids.has(line.id) ||
        !Number.isSafeInteger(line.quantity) || line.quantity < 1 || line.quantity > 9999) {
      throw new InputError('Proveri proizvode i količine u korpi.')
    }
    ids.add(line.id)
    return {id:line.id,quantity:line.quantity}
  })
}

function customerData(raw:unknown): Customer {
  if (!raw || typeof raw !== 'object') throw new InputError('Unesi podatke za dostavu.')
  const value = (k:string,limit:number) => {
    const input = (raw as Record<string,unknown>)[k]
    if (input == null) return ''
    if (typeof input !== 'string' || input.length > limit) throw new InputError('Proveri dužinu unetih podataka.')
    return input.trim().replace(/\s+/g,' ')
  }
  const name = value('name',100), street = value('street',180), city = value('city',80)
  const phone = value('phone',30), postal = value('postal',5), email = value('email',180)
  if (name.length < 2 || street.length < 3 || city.length < 2) throw new InputError('Unesi ime i prezime, adresu i mesto.')
  if (!validPhone(phone)) throw new InputError('Proveri broj telefona.')
  if (!/^\d{5}$/.test(postal)) throw new InputError('Poštanski broj ima pet cifara.')
  if (email && !/^[^\s@,;<>:\x00-\x1f]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/i.test(email)) throw new InputError('Proveri imejl adresu.')
  return {name,phone,street,city,postal,email,note:value('note',500)}
}

export function delivery(subtotal:number) {
  if (subtotal > freeAbove) return {shipping:0,testRate:false}
  const configured = process.env.DELIVERY_RSD?.trim()
  if (configured && /^[1-9]\d{0,6}$/.test(configured)) return {shipping:Number(configured),testRate:process.env.OT_DEMO === '1'}
  const db = new URL(process.env.DATABASE_URL!)
  if (db.hostname === '127.0.0.1' && db.port === '55432' && db.pathname === '/ostrica_dev') {
    return {shipping:500,testRate:true}
  }
  throw new InputError('Poštarina još nije podešena. Pokušaj kasnije.')
}

export async function quote(payload:Payload, items:CartItem[]):Promise<Quote> {
  const products = await payload.find({
    collection:'products',overrideAccess:false,draft:false,depth:1,pagination:false,
    where:{and:[{id:{in:items.map(x=>x.id)}},{_status:{equals:'published'}}]},
  })
  const byId = new Map(products.docs.map(p => [p.id,p]))
  const lines = items.map(({id,quantity}) => {
    const p = byId.get(id)
    const media = p?.image
    return {
      id,quantity,available:!!p && p.available !== false,title:p?.title || 'Proizvod više nije u ponudi',
      sku:p?.sku || '',slug:p?.slug || '',...prices(p ?? {price:0}),
      image:media && typeof media === 'object' && media.url
        ? {src:media.url,alt:media.alt,width:media.width,height:media.height} : null,
    }
  })
  const subtotal = lines.reduce((sum,l) => sum + (l.available ? l.price*l.quantity : 0),0)
  const {shipping,testRate} = delivery(subtotal)
  const total = subtotal + shipping
  if (!Number.isSafeInteger(total)) throw new InputError('Proveri količine u korpi.')
  return {lines,subtotal,shipping,total,testRate,version:hash({lines,shipping,testRate})}
}

export async function checkout(payload:Payload, body:Record<string,unknown>) {
  const items = cartItems(body.items)
  if (body.action === 'quote') return {quote:await quote(payload,items)}
  const key = body.key
  if (body.action !== 'order' || typeof key !== 'string' || !/^[a-f0-9-]{36}$/i.test(key) ||
      typeof body.version !== 'string' || body.version.length !== 64) throw new InputError('Osveži obračun korpe.')
  const input = customerData(body.customer)
  // Na javnom probnom sajtu ne upisujemo podatke posetioca, ni u preglede poruka.
  const customer = process.env.OT_DEMO === '1' ? {
    name:'Probni kupac', phone:'000000000', street:'Probna ulica 1', city:'Probni grad',
    postal:'00000', email:input.email ? 'kupac@example.test' : '', note:'',
  } : input
  const signature = hash({items,customer,version:body.version})
  // Private server-only lookup. Return the receipt number and amount, never the delivery address.
  async function previous() {
    const result = await payload.find({collection:'orders',where:{requestKey:{equals:key}},
      overrideAccess:true,showHiddenFields:true,depth:0,limit:1})
    const order = result.docs[0]
    if (!order) return
    if (order.signature !== signature) throw new InputError('Zahtev je već obrađen sa drugim podacima. Proveri prijem porudžbine.')
    return {receipt:{reference:order.reference,total:order.total}}
  }
  const existing = await previous()
  if (existing) return existing
  const cart = await quote(payload,items)
  if (cart.lines.some(l=>!l.available) || body.version !== cart.version) return {quote:cart,changed:true}
  const reference = 'OT-' + randomUUID().slice(0,8).toUpperCase()
  const {lines,subtotal,shipping,total,testRate} = cart
  try {
    // INSERT upisuje i zadatke za slanje u istoj transakciji (order_mail).
    await payload.create({collection:'orders',overrideAccess:true,data:{
      ...customer,email:customer.email || null,requestKey:key,signature,reference,
      lines,subtotal,shipping,total,testRate,status:'received',payment:'pending',
      history:[{at:new Date().toISOString(),actor:'Kupac',change:'Prijem porudžbine',status:'received',payment:'pending',tracking:''}],
      previews:orderEmails(reference,cart,customer),
    }})
    return {receipt:{reference,total}}
  } catch (error) {
    const duplicate = await previous()
    if (duplicate) return duplicate
    throw error
  }
}
