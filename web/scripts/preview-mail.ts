import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { mkdir } from 'node:fs/promises'
import { chromium } from 'playwright-core'
import { localPayload } from './local'
import { checkout, quote } from '../src/commerce/checkout'
import type { Preview } from '../src/commerce/model'

const baseURL = process.argv.includes('--preview') ? 'http://127.0.0.1:3101' : 'http://127.0.0.1:3100'
const db = await localPayload()
const key = randomUUID()
const customer = {name:'Probni Kupac',email:'proba@example.test',street:'Probna 1',city:'Probno mesto',
  postal:'11000',phone:'0600000000',note:'Pozovite pre dostave.'}
let userId:number|undefined
const output = '.local/mail'
const lookup = {collection:'orders',where:{requestKey:{equals:key}}} as const
try {
  await mkdir(output,{recursive:true})
  const products = await db.find({collection:'products',where:{slug:{in:['crni-greben','tara']}}})
  const items = products.docs.map(p=>({id:p.id,quantity:1}))
  assert.equal(items.length,2)
  const {version} = await quote(db,items)
  await checkout(db,{action:'order',items,customer,key,version})
  const order = (await db.find(lookup)).docs[0]
  const data = {email:key+'@example.test',password:randomUUID()}
  userId = (await db.create({collection:'users',data})).id
  const {token} = await db.login({collection:'users',data})
  assert(token)
  const browser = await chromium.launch({channel:'chrome',headless:true})
  try {
    const context = await browser.newContext({baseURL})
    await context.route('**/*',route=>new URL(route.request().url()).origin===baseURL ? route.continue() : route.abort())
    await context.addCookies([{name:'payload-token',value:token,url:baseURL}])
    const page = await context.newPage()
    page.setDefaultTimeout(180000)
    page.on('pageerror',e=>console.error(e.message))
    await page.route('/mail-preview',route=>route.fulfill({contentType:'text/html',body:'<!doctype html>'}))
    await page.goto('/mail-preview')
    for (const [i,m] of (order.previews as Preview[]).entries()) {
      for (const width of [320,580]) {
        await page.setViewportSize({width,height:480})
        await page.setContent(m.html!)
        assert(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth))
        assert(await page.evaluate(()=>Array.from(document.images).filter(i=>i.naturalWidth>0).length>=2))
        await page.screenshot({path:output+'/'+(i?'kupac':'prodavac')+'-'+width+'.png',fullPage:true})
      }
    }
    await page.setViewportSize({width:1280,height:850})
    await page.goto('/admin/collections/orders?order='+order.reference,{waitUntil:'domcontentloaded'})
    await page.locator('.od-mail summary').click()
    await page.getByText('Lokalni pregled · bez slanja').first().waitFor()
    assert.equal(await page.locator('.od-mail iframe').count(),2)
    assert.equal(await page.locator('.od-mail button').count(),0)
    for (const width of [390,1280]) {
      await page.setViewportSize({width,height:850})
      await page.locator('.od-mail summary').evaluate(el=>el.scrollIntoView({block:'start'}))
      await page.frameLocator('.od-mail iframe').first().getByText('Nova porudžbina',{exact:true}).waitFor()
      await page.screenshot({path:output+'/panel-'+width+'.png'})
    }
    console.log('OK — link do porudžbine, panel i prikaz oba imejla na 320 i 580 px.')
  } finally {await browser.close()}
} finally {
  try {
    if (userId) await db.delete({collection:'users',id:userId})
    for (const order of (await db.find(lookup)).docs) await db.delete({collection:'orders',id:order.id})
  } finally {await db.destroy()}
}
process.exit(0)
