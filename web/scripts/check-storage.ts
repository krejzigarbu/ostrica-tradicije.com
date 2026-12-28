import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { chromium } from 'playwright-core'
import { basketKey, favoritesKey, emptyBasket, parseBasket, parseFavorites } from '../src/commerce/storage'

const key = randomUUID()
const line = {id:1,quantity:2}
const basket = {items:[line],key}
for (const invalid of [null,{},[],{...basket,key:'stari'},{key,items:Array(501).fill(line)}]) {
  assert.deepEqual(parseBasket(invalid),emptyBasket)
}
assert.deepEqual(parseBasket({key,items:[
  null,{},line,line,{id:0,quantity:1},{id:2,quantity:1.5},{id:3,quantity:10000},
  {id:4,quantity:-1},{id:2147483648,quantity:1},
]}),basket)
assert.deepEqual(parseFavorites([1,2,1,0,-2,'3',null,1.5,2147483648]),[1,2])

const baseURL = process.argv.includes('--preview') ? 'http://127.0.0.1:3101' : 'http://127.0.0.1:3100'
const browser = await chromium.launch({channel:'chrome',headless:true})
try {
  const context = await browser.newContext({baseURL})
  const errors:string[] = []
  context.on('page',p=>{
    p.on('pageerror',e=>errors.push(e.message))
    p.on('console',m=>{ if (m.type()==='error' && /hydrat/i.test(m.text())) errors.push(m.text()) })
  })
  const page = await context.newPage()
  page.setDefaultTimeout(30000)
  const read = (key:string)=>page.evaluate(k=>localStorage.getItem(k),key)
  const heart = page.locator('.model-buy .love')
  const open = ()=>page.locator('.store-header [aria-label="Omiljeni"]').click()
  const panel = page.locator('dialog[data-view=saved]')
  const cart = page.locator('dialog[data-view=cart]')
  const ready = ()=>page.locator('.header-cart:enabled').waitFor()
  const count = (n:number)=>page.locator('#saved-count').filter({hasText:'Broj proizvoda: '+n}).waitFor({state:'attached'})
  await page.goto('/noz/crni-greben')
  await ready()
  await heart.click()
  await count(1)
  const [id] = JSON.parse((await read(favoritesKey))!)
  assert.equal(typeof id,'number')
  await page.locator('.model-buy .cta').click()
  await cart.locator('.cart-total').waitFor()
  const original = JSON.parse((await read(basketKey))!)
  assert.deepEqual(original,{items:[{id,quantity:1}],key:original.key})
  await cart.locator('a[href="/porucivanje"]').click()
  await page.locator('.checkout .cart-total').waitFor()
  await count(1)
  await page.evaluate(({basketKey,favoritesKey,original,id})=>{
    localStorage.setItem(basketKey,JSON.stringify({...original,total:1,version:'staro',
      items:[{id,quantity:1,price:1},null,{id,quantity:2},{id:-1,quantity:1}]}))
    localStorage.setItem(favoritesKey,JSON.stringify([id,id,null,-1,2147483647]))
  },{basketKey,favoritesKey,original,id})
  await page.route('**/api/omiljeni',route=>route.abort(),{times:1})
  await page.reload()
  await page.locator('.checkout .cart-total').waitFor()
  assert.equal(await page.locator('.checkout .cart-amount strong').first().textContent(),'9.900 RSD')
  assert.deepEqual(JSON.parse((await read(basketKey))!),original)
  await open()
  await panel.getByRole('alert').waitFor()
  assert.equal(await read(favoritesKey),JSON.stringify([id,2147483647]))
  await panel.getByText('Pokušaj ponovo').click()
  await panel.locator('a[href="/noz/crni-greben"]').click()
  await page.locator('.model-buy .love[aria-pressed=true]').waitFor()
  assert.equal(await read(favoritesKey),JSON.stringify([id]))
  const second = await context.newPage()
  await second.goto('/noz/crni-greben')
  await second.locator('.model-buy .love[aria-pressed=true]').click()
  await count(0)
  assert.equal(await read(favoritesKey),null)
  await second.evaluate(()=>localStorage.clear())
  await page.locator('.header-cart b').filter({hasText:'0'}).waitFor()
  await second.close()
  await page.evaluate(keys=>keys.forEach(k=>localStorage.setItem(k,'{')), [basketKey,favoritesKey])
  await page.reload()
  await ready()
  assert.equal(await read(basketKey),null)
  assert.equal(await read(favoritesKey),null)
  console.log('Obnova, navigacija, provera kataloga, obračun, neispravni zapisi i dva taba OK')

  await page.addInitScript({content:`Object.defineProperty(window,'localStorage',{
    get(){throw new DOMException('Blokirano','SecurityError')}
  })`})
  await page.reload()
  await ready()
  await assert.rejects(read(basketKey),/Blokirano/)
  await heart.click()
  await open()
  await panel.locator('.savedRow').waitFor()
  await panel.getByText(/ne dozvoljava/).waitFor()
  await panel.getByRole('button',{name:'Zatvori'}).click()
  await page.locator('.model-buy .cta').click()
  await cart.locator('.cart-total').waitFor()
  await cart.getByText(/ne dozvoljava/).waitFor()
  await cart.locator('a[href="/porucivanje"]').click()
  await page.locator('.checkout .cart-total').waitFor()
  await count(1)
  assert.deepEqual(errors,[])
  console.log('Rad bez pristupa lokalnom skladištu OK')
} finally { await browser.close() }
