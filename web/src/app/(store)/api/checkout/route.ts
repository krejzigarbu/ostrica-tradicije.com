import { getPayload } from 'payload'
import { after } from 'next/server'
import { deliverMail } from '@/commerce/mail-queue'
import { mailEnabled } from '@/commerce/order-email'
import config from '@payload-config'
import { checkout, InputError } from '@/commerce/checkout'

export async function POST(request:Request) {
  const json = (value:unknown,status = 200) => Response.json(value,{status,headers:{'Cache-Control':'no-store'}})
  if (!request.headers.get('content-type')?.startsWith('application/json')) return json({error:'Neispravan zahtev.'},415)
  try {
    const body = await request.json().catch(()=>null)
    if (!body || typeof body !== 'object') throw new InputError('Proveri podatke.')
    const payload = await getPayload({config})
    const result = await checkout(payload,body)
    if ('receipt' in result && result.receipt && mailEnabled()) {
      const {reference} = result.receipt
      after(async ()=>{
        try {await deliverMail(payload,reference)}
        catch {payload.logger.error('Proverite servis i red za slanje imejlova porudžbina.')}
      })
    }
    return json(result,'changed' in result ? 409 : 200)
  } catch (error) {
    if (error instanceof InputError) return json({error:error.message},400)
    return json({error:'Provera nije uspela. Pokušaj ponovo sa istim podacima.'},503)
  }
}
