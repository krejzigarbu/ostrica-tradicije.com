import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { mkdir } from 'node:fs/promises'
import { chromium, type Browser, type Locator } from 'playwright-core'
import type { Payload } from 'payload'
import { localPayload } from './local'
import { delivery } from '../src/commerce/checkout'
import { basketKey, favoritesKey } from '../src/commerce/storage'
import type { Preview, QuotedLine } from '../src/commerce/model'

const baseURL = process.argv.includes('--preview') ? 'http://127.0.0.1:3101' : 'http://127.0.0.1:3100'
const output = '.local/purchase'
const money = (amount:number) => amount.toLocaleString('sr-Latn-RS') + ' RSD'

async function purchase(db:Payload, browser:Browser, mobile:boolean) {
  const device = mobile ? 'telefon' : 'racunar'
  const viewport = mobile ? {width:390,height:844} : {width:1440,height:900}
  const context = await browser.newContext({baseURL,viewport,hasTouch:mobile,isMobile:mobile,locale:'sr-Latn-RS'})
  const page = await context.newPage()
  page.setDefaultTimeout(60000)
  const errors:string[] = []
  page.on('pageerror', error => errors.push(error.message))
  const click = (control:Locator) => mobile ? control.tap() : control.click()
  const cart = page.locator('dialog[data-view="cart"]')
  const panel = page.locator('.checkout')
  const form = panel.locator('form')
  const send = form.locator('button[type=submit]')
  const field = (name:string) => form.locator('[name="' + name + '"]')
  const header = page.locator('.store-header')
  const openCart = () => click(header.getByRole('button',{name:'Korpa',exact:true}))
  const slug = mobile ? 'tara' : 'crni-greben'
  const unit = mobile ? 5900 : 9900
  const quantity = mobile ? 2 : 1
  const subtotal = unit * quantity
  const shipping = mobile ? 0 : delivery(subtotal).shipping
  const total = subtotal + shipping
  const customer = {
    name:'Probni Kupac', phone:'0600000000', street:'Probna 1', city:'Probno mesto', postal:'11000',
    email:mobile ? '' : 'proba@example.test', note:'Proba ' + device + ' ' + randomUUID().slice(0,8),
  }
  const lookup = {collection:'orders',where:{note:{equals:customer.note}},depth:0,showHiddenFields:true} as const
  const keys = new Set<string>()
  let lostReceipt:string | undefined
  let attempts = 0
  let failQuote = mobile
  // Let the server save the order, then drop only the first successful response on mobile.
  await page.route(baseURL + '/api/checkout',async route => {
    const body = route.request().postDataJSON()
    if (body.action === 'quote' && failQuote) {
      failQuote = false
      return route.abort('internetdisconnected')
    }
    if (body.action === 'order') {
      keys.add(body.key)
      attempts++
      if (mobile && !lostReceipt) {
        const response = await route.fetch()
        if (!response.ok()) return route.fulfill({response})
        lostReceipt = (await response.json()).receipt.reference
        return route.abort('connectionreset')
      }
    }
    return route.continue()
  })

  async function layout(label:string, target:Locator) {
    await target.waitFor()
    await page.evaluate(()=>document.fonts.ready)
    assert(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth),label)
    assert(await target.evaluate(el=>el.scrollWidth <= el.clientWidth + 1),label)
    await target.screenshot({path:output+'/'+device+'-'+label+'.jpg',quality:90,animations:'disabled'})
  }
  async function amounts(scope:Locator, sum:number, fee:number) {
    await scope.locator('.basket[aria-busy=false] .cart-total').waitFor()
    assert.deepEqual(await scope.locator('.cart-amount strong').allTextContents(),[money(sum),fee ? money(fee) : 'Besplatna'])
    assert.equal(await scope.locator('.cart-total strong').textContent(),money(sum+fee))
  }
  try {
    assert.equal((await db.find(lookup)).totalDocs,0)
    await page.goto('/',{waitUntil:'domcontentloaded',timeout:180000})
    await openCart()
    await cart.locator('.cart-empty').waitFor({timeout:10000})
    await click(cart.getByRole('button',{name:'Zatvori'}))
    if (mobile) {
      await click(header.getByRole('button',{name:'Meni',exact:true}))
      await click(page.locator('.menu-pages summary'))
      await click(page.locator('.menu-pages a[href="/kategorije/preklopni-nozevi"]'))
      await click(page.locator('main .product[href="/noz/tara"]'))
    } else {
      await click(page.locator('.showcase a[href="/noz/crni-greben"]'))
    }
    await page.waitForURL('**/noz/'+slug)
    assert.equal(await page.locator('.model-price strong').textContent(),money(unit))
    await click(page.locator('.model-buy .love'))
    const favorites = await page.evaluate(key=>localStorage.getItem(key),favoritesKey)
    assert(favorites)
    await click(page.locator('.model-buy [aria-label="Povećaj količinu"]'))
    assert.equal(await page.locator('.model-total strong').textContent(),money(2*unit))
    await click(page.locator('.model-buy .cta'))
    if (mobile) {
      await cart.getByRole('alert').waitFor()
      assert.equal(await cart.locator('a[href="/porucivanje"]').count(),0)
      await click(cart.getByRole('button',{name:'Pokušaj ponovo'}))
    }
    await amounts(cart,unit*2,0)
    await click(cart.locator('.cart-step button').first())
    await amounts(cart,unit,delivery(unit).shipping)
    assert(await cart.locator('.cart-step button').first().isDisabled())
    if (mobile) {
      await click(cart.locator('.cart-step button').last())
      await amounts(cart,subtotal,shipping)
    } else {
      await click(cart.locator('.cart-cost button'))
      await cart.locator('.cart-empty').waitFor()
      await click(cart.locator('.basket-close'))
      await click(header.locator('.brand'))
      await page.locator('#ponuda').waitFor()
      if (await page.locator('#ponuda .more').isVisible()) await click(page.locator('#ponuda .more'))
      await click(page.locator('#ponuda article').filter({has:page.locator('a[href="/noz/tara"]')}).locator('.quick'))
      await amounts(cart,5900,delivery(5900).shipping)
      await click(cart.locator('.basket-close'))
      await click(header.getByRole('button',{name:'Omiljeni',exact:true}))
      await click(page.locator('.savedRow a[href="/noz/crni-greben"]'))
      await click(page.locator('.model-buy .cta'))
      await amounts(cart,unit+5900,0)
      assert.equal(await cart.locator('.cart-line').count(),2)
      await click(cart.getByRole('button',{name:'Ukloni Tara'}))
      await amounts(cart,subtotal,shipping)
    }
    await page.reload({waitUntil:'domcontentloaded'})
    await header.locator('.header-cart b').filter({hasText:String(quantity)}).waitFor()
    await openCart()
    await amounts(cart,subtotal,shipping)
    await layout('korpa',cart)
    await click(cart.locator('a[href="/porucivanje"]'))
    await amounts(form,subtotal,shipping)
    console.log(device,'— proizvod, količine, obnova korpe i obračun OK')
    await click(send)
    assert(await field('name').evaluate((el:HTMLInputElement)=>el.validity.valueMissing && el===document.activeElement))
    for (const [name,value] of Object.entries(customer)) {
      if (name === 'note') await click(form.locator('summary'))
      await field(name).fill(value)
    }
    await field('postal').fill('1234')
    await click(send)
    assert(await field('postal').evaluate((el:HTMLInputElement)=>el.validity.patternMismatch))
    assert.equal(attempts,0)
    await field('postal').fill(customer.postal)
    await field('phone').fill('abcdefgh')
    await click(send)
    assert(await field('phone').evaluate((el:HTMLInputElement)=>el.validity.customError && el===document.activeElement))
    assert.equal(attempts,0)
    assert.equal((await db.find(lookup)).totalDocs,0)
    await field('phone').fill(customer.phone)
    assert(await field('phone').evaluate((el:HTMLInputElement)=>el.validity.valid))
    for (const width of mobile ? [320,360,412,768,390] : [966,1024,1280,1440]) {
      await page.setViewportSize({...viewport,width})
      assert(await form.evaluate(el=>document.documentElement.scrollWidth<=innerWidth &&
        Array.from(el.querySelectorAll('input,textarea,button')).every(n=>n.getBoundingClientRect().right<=innerWidth+1)),
      'Prelivanje obrasca pri širini '+width)
    }
    await layout('obrazac',panel)
    await click(send)
    if (mobile) {
      await form.getByText(/Prekid veze/).waitFor()
      assert(lostReceipt)
      assert.equal((await db.find(lookup)).totalDocs,1)
      assert.equal(await field('street').inputValue(),customer.street)
      await click(send)
    }
    await panel.getByRole('heading',{name:/Porudžbina je primljena/i}).waitFor()
    await layout('potvrda',panel)
    const result = await db.find(lookup)
    assert.equal(result.totalDocs,1)
    const order = result.docs[0]
    assert.equal(keys.size,1)
    assert(keys.has(order.requestKey))
    assert.equal(order.status,'received')
    assert.equal(order.payment,'pending')
    assert.deepEqual([order.subtotal,order.shipping,order.total],[subtotal,shipping,total])
    const lines = order.lines as QuotedLine[]
    assert.equal(lines.length,1)
    assert.deepEqual([lines[0].slug,lines[0].quantity,lines[0].price],[slug,quantity,unit])
    for (const key of Object.keys(customer) as (keyof typeof customer)[]) {
      assert.equal(order[key] || '',customer[key],key)
    }
    assert.equal((order.previews as Preview[]).length,mobile?1:2)
    assert.equal(await panel.locator('.kicker').textContent(),'Porudžbina '+order.reference)
    assert((await panel.locator('strong').innerText()).includes(money(total)))
    if (mobile) assert.equal(order.reference,lostReceipt)
    assert.equal(await header.locator('.header-cart b').textContent(),'0')
    assert.equal(await page.evaluate(key=>localStorage.getItem(key),basketKey),null)
    assert.equal(await page.evaluate(key=>localStorage.getItem(key),favoritesKey),favorites)
    await click(panel.locator('a[href="/proizvodi"]'))
    await page.waitForURL('**/proizvodi')
    await openCart()
    await cart.locator('.cart-empty').waitFor()
    assert.deepEqual(errors,[])
    console.log(device,order.reference,subtotal,shipping,total,'RSD — potvrda, jedan zapis i prazna korpa OK')
  } catch (error) {
    console.error(device,page.url(),errors)
    await page.screenshot({path:output+'/'+device+'-greska.jpg'}).catch(()=>{})
    throw error
  } finally {
    await context.close()
    for (const order of (await db.find(lookup)).docs) {
      if (keys.has(order.requestKey) && order.name === customer.name) {
        await db.delete({collection:'orders',id:order.id})
      }
    }
    assert.equal((await db.find(lookup)).totalDocs,0)
  }
}

await mkdir(output,{recursive:true})
const db = await localPayload()
try {
  const browser = await chromium.launch({channel:'chrome',headless:true})
  try {
    await purchase(db,browser,false)
    await purchase(db,browser,true)
  } finally {await browser.close()}
} finally {await db.destroy()}
process.exit(0)
