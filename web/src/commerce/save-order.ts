import { sql, type PostgresAdapter } from '@payloadcms/db-postgres'
import type { Payload } from 'payload'
import type { Order, User } from '../payload-types'
import { payments, states, transitions, type Event, type State, type Payment } from './model'

export type OrderEdit = {
  id:number,updatedAt:string,status:State,payment:Payment,tracking:string,internalNote:string
}

type SaveResult = {doc:Order,error?:never} | {doc?:never,error:string}

export async function saveOrder(payload:Payload,user:User,input:OrderEdit):Promise<SaveResult> {
  const {id,status,payment} = input
  if (!Number.isSafeInteger(id) || !Object.hasOwn(states,status) || !Object.hasOwn(payments,payment) ||
      typeof input.tracking !== 'string' || typeof input.internalNote !== 'string' ||
      input.tracking.length>100 || input.internalNote.length>1500) return {error:'Proveri unete podatke.'}

  const db = payload.db
  const transactionID = await db.beginTransaction()
  if (!transactionID) throw Error('Obrada porudžbine zahteva transakciju.')
  try {
    // Zaključavanje, čitanje i upis moraju koristiti istu PostgreSQL konekciju.
    const session = db.sessions?.[transactionID] as PostgresAdapter['sessions'][string] | undefined
    if (!session) throw Error('Nedostaje transakcija porudžbine.')
    const tx = session.db
    await tx.execute(sql`SELECT id FROM orders WHERE id = ${id} FOR UPDATE`)
    const result = await applyEdit(payload,user,input,transactionID)
    // updated_at ima preciznost od jedne milisekunde. Svaki upis mora promeniti verziju.
    if (result.doc && result.doc.updatedAt <= input.updatedAt) {
      const next = new Date(Date.parse(input.updatedAt)+1).toISOString()
      await tx.execute(sql`UPDATE orders SET updated_at = ${next} WHERE id = ${id}`)
      result.doc.updatedAt = next
    }
    await db.commitTransaction(transactionID)
    return result
  } catch (error) {
    await db.rollbackTransaction(transactionID)
    throw error
  }
}

async function applyEdit(payload:Payload,user:User,input:OrderEdit,transactionID:number|string) {
  const {id,updatedAt,status,payment} = input
  const opts = {collection:'orders',user,overrideAccess:false,depth:0,req:{transactionID}} as const
  const order = await payload.findByID({...opts,id})
  if (order.updatedAt !== updatedAt) return {error:'Porudžbina je izmenjena. Zatvori pregled i osveži listu.'}
  if (status !== order.status && !transitions[order.status].includes(status)) return {error:'Ova promena statusa nije moguća.'}
  const tracking = input.tracking.trim()
  const internalNote = input.internalNote.trim()
  const change = [
    status !== order.status && states[status],
    payment !== order.payment && payments[payment],
    tracking !== (order.tracking || '') && 'Izmenjen broj pošiljke',
    internalNote !== (order.internalNote || '') && 'Izmenjena beleška',
  ].filter(Boolean).join(' · ')
  if (!change) return {error:'Nema izmena za čuvanje.'}
  const event: Event = {at:new Date().toISOString(),actor:user.email,change,status,payment,tracking}
  const history = [...(order.history as Event[]),event]
  const doc = await payload.update({...opts,id,context:{processOrder:true},data:{status,payment,tracking,internalNote,history}})
  return {doc}
}
