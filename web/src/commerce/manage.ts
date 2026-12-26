'use server'

import { headers } from 'next/headers'
import { getPayload, type Where } from 'payload'
import config from '@payload-config'
import { states, type Preview } from './model'
import { mailEnabled } from './order-email'
import { mailStatus, requeue, deliverMail } from './mail-queue'
import { after } from 'next/server'
import { saveOrder, type OrderEdit } from './save-order'

async function staff() {
  const payload = await getPayload({config})
  const {user} = await payload.auth({headers:await headers()})
  if (user?.collection !== 'users') throw Error('Potrebna je prijava.')
  return {payload,user}
}

export async function findOrders(query:string,status:string,unpaid:boolean,page:number) {
  const {payload,user} = await staff()
  const and:Where[] = []
  const text = String(query).trim().slice(0,90)
  if (text) and.push({or:['reference','name','phone','city','tracking','email'].map(k=>({[k]:{contains:text}}))})
  if (Object.hasOwn(states,status)) and.push({status:{equals:status}})
  if (unpaid) and.push({payment:{equals:'pending'}},{status:{not_in:['cancelled','returned']}})
  const opts = {collection:'orders',user,overrideAccess:false} as const
  const [orders,newOrders] = await Promise.all([
    payload.find({...opts,depth:0,select:{previews:false},sort:['-createdAt','-id'],limit:20,page:Number.isSafeInteger(page)&&page>0?page:1,
      where:and.length ? {and} : {}}),
    payload.count({...opts,where:{status:{equals:'received'}}}),
  ])
  return {docs:orders.docs,total:orders.totalDocs,pages:orders.totalPages,received:newOrders.totalDocs}
}

export async function processOrder(input:OrderEdit) {
  const {payload,user} = await staff()
  return saveOrder(payload,user,input)
}

export async function readMail(id:number) {
  const {payload,user} = await staff()
  if (!Number.isSafeInteger(id)) throw Error('Proveri broj porudžbine.')
  const order = await payload.findByID({collection:'orders',id,user,overrideAccess:false,select:{previews:true}})
  const jobs = await mailStatus(payload,id)
  return {enabled:mailEnabled(),messages:(order.previews as Preview[]).map((message,slot)=>({
    message,job:jobs.find(j=>j.slot===slot),
  }))}
}

export async function repeatMail(id:number,slot:number,generation:number) {
  const {payload,user} = await staff()
  if (!mailEnabled() || !Number.isSafeInteger(id) || ![0,1].includes(slot) || !Number.isSafeInteger(generation)) {
    throw Error('Slanje nije dostupno.')
  }
  const {reference} = await payload.findByID({collection:'orders',id,user,overrideAccess:false,select:{reference:true}})
  if (await requeue(payload,id,slot,generation)) {
    after(async ()=>{
      try {await deliverMail(payload,reference)}
      catch {payload.logger.error('Proverite red za slanje imejlova porudžbina.')}
    })
  }
}
