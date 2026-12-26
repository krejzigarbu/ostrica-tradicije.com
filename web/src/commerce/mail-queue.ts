import { sql } from '@payloadcms/db-postgres'
import type { Payload } from 'payload'
import type { Preview } from './model'
import { mailEnabled, sender, shopInbox } from './order-email'

type Job = {
  order_id:number, slot:number, generation:number, attempts:number,
  reference:string, message:Preview, expired:boolean
}
type Transport = (message:Preview,key:string)=>Promise<{id:string}|{problem:string,retry:boolean}>

export async function sendWithResend(message:Preview,key:string,token:string,request=fetch) {
  const {to,subject,html,text} = message
  const response = await request('https://api.resend.com/emails',{
    method:'POST',signal:AbortSignal.timeout(10000),redirect:'error',
    headers:{Authorization:'Bearer '+token,'Content-Type':'application/json','Idempotency-Key':key},
    body:JSON.stringify({from:sender,to:[to],reply_to:shopInbox,subject,text,html}),
  })
  if (response.ok) {
    const result = await response.json()
    if (typeof result?.id === 'string' && result.id) return {id:result.id as string}
    throw Error('Nedostaje potvrda servisa.')
  }
  const status = response.status
  return {problem:'Resend · HTTP '+status,retry:[408,409,429].includes(status) || status>=500}
}

export async function processMail(payload:Payload,limit:number,send:Transport,reference?:string) {
  const db = payload.db.drizzle
  let processed = 0
  while (processed<limit) {
    // Kratka rezervacija. Pad procesa oslobađa posao za dva minuta.
    const claim = await db.execute(sql`
      WITH candidate AS (
        SELECT m.order_id,m.slot,o.reference,o.previews->m.slot AS message
        FROM order_mail m JOIN orders o ON o.id=m.order_id
        WHERE m.state IN ('pending','sending') AND m.due_at<=now()
          ${reference ? sql`AND o.reference=${reference}` : sql``}
        ORDER BY m.due_at,m.order_id,m.slot LIMIT 1 FOR UPDATE OF m SKIP LOCKED
      )
      UPDATE order_mail m SET state='sending',attempts=m.attempts+1,
        due_at=now()+interval '2 minutes',started_at=coalesce(m.started_at,now())
      FROM candidate c WHERE m.order_id=c.order_id AND m.slot=c.slot
      RETURNING m.order_id,m.slot,m.generation,m.attempts,c.reference,c.message,
        m.started_at < now()-interval '23 hours' AS expired
    `)
    const job = claim.rows[0] as Job | undefined
    if (!job) break
    const {order_id,slot,generation,attempts,message} = job
    let result:Awaited<ReturnType<Transport>>
    if (job.expired || attempts>5) {
      result = {problem:'Proverite prethodne pokušaje u Resend panelu.',retry:false}
    } else if (message?.delivery!=='resend' || !message.to || (slot===0 && message.to!==shopInbox)) {
      result = {problem:'Proverite primaoca i sadržaj poruke.',retry:false}
    } else {
      try {
        result = await send(message,`order/${job.reference}/${slot}/${generation}`)
      } catch {
        result = {problem:'Servis nije potvrdio prijem.',retry:true}
      }
    }
    const id = 'id' in result ? result.id : null
    const problem = 'problem' in result ? result.problem : null
    const retry = 'retry' in result && result.retry && attempts<5
    const delay = [1,5,30,120][attempts-1] ?? 0
    await db.execute(sql`
      UPDATE order_mail SET state=${id ? 'sent' : retry ? 'pending' : 'failed'},
        provider_id=${id},problem=${problem},accepted_at=${id ? new Date().toISOString() : null},
        due_at=now()+${delay}*interval '1 minute'
      WHERE order_id=${order_id} AND slot=${slot} AND state='sending'
        AND generation=${generation} AND attempts=${attempts}
    `)
    processed++
  }
  return processed
}

export async function deliverMail(payload:Payload,reference?:string) {
  if (!mailEnabled()) return 0
  const token = process.env.RESEND_API_KEY?.trim()
  if (!token) throw Error('Nedostaje RESEND_API_KEY.')
  return processMail(payload,reference ? 2 : 50,(message,key)=>sendWithResend(message,key,token),reference)
}

export async function requeue(payload:Payload,id:number,slot:number,generation:number) {
  // Dvostruki klik sa iste verzije ne može da pokrene dve nove kopije.
  const result = await payload.db.drizzle.execute(sql`
    UPDATE order_mail SET state='pending',attempts=0,generation=generation+1,
      started_at=NULL,due_at=now(),problem=NULL,accepted_at=NULL,provider_id=NULL
    WHERE order_id=${id} AND slot=${slot} AND generation=${generation} AND state IN ('failed','sent')
    RETURNING order_id
  `)
  return result.rows.length===1
}

export async function mailStatus(payload:Payload,id:number) {
  const result = await payload.db.drizzle.execute(sql`
    SELECT slot,state,generation,attempts,accepted_at,problem,due_at FROM order_mail WHERE order_id=${id}
  `)
  return result.rows as {
    slot:number,state:'pending'|'sending'|'sent'|'failed',generation:number,
    attempts:number,accepted_at:Date|null,problem:string|null,due_at:Date
  }[]
}
