'use client'

import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { Icon, Picture, price, ProductPrice } from './common'
import { freeAbove, maxProducts, maxQuantity, validProductId, type Quote } from '@/commerce/model'
import { basketKey, emptyBasket as empty, parseBasket, readStored, watchStored, writeStored, type Basket } from '@/commerce/storage'

export type Receipt = {reference:string,total:number}
const storageWarning = 'Pregledač ne dozvoljava čuvanje korpe posle osvežavanja.'

async function send(data:object):Promise<{quote?:Quote,receipt?:Receipt,changed?:boolean}> {
  const response = await fetch('/api/checkout',{
    method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),
  })
  const result = await response.json()
  if (result.error || (!result.quote && !result.receipt)) throw Error(result.error || 'Obračun nije dostupan.')
  return result
}

export function useBasket() {
  const current = useRef<Basket>(empty)
  const [basket,set] = useState<Basket>(empty)
  const [quote,display] = useState<Quote>()
  const [pending,wait] = useState(true)
  const [sending,lock] = useState(false)
  const [error,report] = useState('')
  const [warning,warn] = useState('')
  const [retry,allowRetry] = useState(false)
  const posting = useRef(false)
  const revision = useRef(0)

  const load = useCallback(async (next:Basket) => {
    const serial = ++revision.current
    current.current = next
    set(next)
    report('')
    allowRetry(false)
    if (!next.items.length) {display(undefined);wait(false);return}
    wait(true)
    try {
      const result = await send({action:'quote',items:next.items})
      if (revision.current === serial) display(result.quote)
    } catch {
      if (revision.current === serial) {
        display(undefined)
        report('Ne možemo da proverimo korpu. Pokušaj ponovo.')
        allowRetry(true)
      }
    } finally {if (revision.current === serial) wait(false)}
  },[])
  useEffect(()=>watchStored(basketKey,()=>{
    if (posting.current) return
    const restored = readStored(basketKey, parseBasket)
    warn(restored ? '' : storageWarning)
    void load(restored ?? current.current)
  }),[load])

  function update(next:Basket) {
    warn(writeStored(basketKey, next) ? '' : storageWarning)
    void load(next)
  }

  function change(id:number,quantity:number) {
    if (posting.current || !validProductId(id) || !Number.isSafeInteger(quantity) || quantity < 0) return
    const lines = current.current.items
    const items = lines.filter(x=>x.id !== id)
    if (quantity>0) {
      const i = lines.findIndex(x=>x.id===id)
      if (items.length >= maxProducts) {
        warn('U korpi može biti najviše '+maxProducts+' različitih proizvoda.')
        return
      }
      items.splice(i<0 ? items.length : i,0,{id,quantity:Math.min(quantity,maxQuantity)})
    }
    update(items.length ? {items,key:crypto.randomUUID()} : empty)
  }
  function add(id:number,n:number) {
    change(id,(current.current.items.find(x=>x.id===id)?.quantity || 0)+n)
  }
  const blocked = !quote || pending || sending || retry || quote.lines.some(x=>!x.available)
  async function submit(customer:FormData) {
    if (blocked || posting.current) return
    posting.current = true
    lock(true)
    report('')
    try {
      const res = await send({items:basket.items,key:basket.key,action:'order',version:quote.version,customer:Object.fromEntries(customer)})
      if (res.receipt) {
        if (!writeStored(basketKey, empty, JSON.stringify(basket))) warn(storageWarning)
        await load(empty)
        return res.receipt
      }
      if (res.quote) display(res.quote)
      report('Ponuda se promenila. Proveri nove iznose i dostupnost pre ponovnog slanja.')
    } catch (e) {
      report(e instanceof Error && !(e instanceof TypeError) ? e.message : 'Prekid veze. Pokušaj ponovo sa istim podacima.')
    } finally {posting.current=false;lock(false)}
  }
  return {quote,change,add,submit,error,warning,blocked,pending,sending,retry,clear:()=>update(empty),
    refresh:()=>void load(current.current),count:basket.items.reduce((sum,l)=>sum+l.quantity,0)}
}

export const CartContext = createContext<ReturnType<typeof useBasket> | null>(null)
export const useCart = () => useContext(CartContext)!

export function CartSummary({checkout=false}:{checkout?:boolean}) {
  const {quote,pending,sending,change,blocked,error,warning,retry,refresh,clear} = useCart()
  const unavailable = quote?.lines.some(l=>!l.available)
  return <div className="basket" aria-busy={pending}>
    {warning && <p role="status">{warning}</p>}
    {pending && !quote && <p role="status">Proveravamo korpu…</p>}
    {quote && <>
      <div className="cart-lines">
        {quote.lines.map(line=><div className="cart-line" key={line.id}>
          <div className="cart-picture"><Picture photo={line.image}/></div>
          <div>
            {line.slug ? <Link href={'/noz/'+line.slug}>{line.title}</Link> : <strong>{line.title}</strong>}
            {line.available ? <div className="cart-step">
              <button type="button" disabled={pending || sending || line.quantity===1} aria-label={'Smanji količinu za '+line.title}
                onClick={()=>change(line.id,line.quantity-1)}><Icon name="minus"/></button>
              <output>{line.quantity}</output>
              <button type="button" disabled={pending || sending || line.quantity>=maxQuantity} aria-label={'Povećaj količinu za '+line.title}
                onClick={()=>change(line.id,line.quantity+1)}><Icon name="plus"/></button>
            </div> : <span className="cart-unavailable">Nedostupno</span>}
          </div>
          <div className="cart-cost">
            <button type="button" disabled={sending || pending} aria-label={'Ukloni '+line.title} onClick={()=>change(line.id,0)}><Icon name="close"/></button>
            <strong>{line.available ? <ProductPrice item={line} quantity={line.quantity}/> : '—'}</strong>
          </div>
        </div>)}
      </div>
      {!unavailable && <div className="cart-delivery">
        <span><Icon name="truck"/>{quote.subtotal > freeAbove ? 'Dostava je besplatna.' : 'Još '+price(freeAbove+1-quote.subtotal)+' do besplatne dostave.'}</span>
        <div className="meter"><i style={{width:Math.min(100,quote.subtotal/(freeAbove+1)*100)+'%'}}/></div>
      </div>}
      {unavailable ? <p role="alert">Ukloni nedostupne proizvode pre nastavka.</p> : <>
        <div className="cart-amount">Proizvodi <strong>{price(quote.subtotal)}</strong></div>
        <div className="cart-amount">Dostava {quote.testRate && '(probna tarifa)'} <strong>{quote.shipping ? price(quote.shipping) : 'Besplatna'}</strong></div>
        <div className="sum cart-total">Ukupno <strong>{price(quote.total)}</strong></div>
      </>}
    </>}
    {error && <p role="alert">{error}</p>}
    {retry && <div className="cart-retry"><button type="button" className="outline" onClick={refresh}>Pokušaj ponovo</button>
      <button type="button" onClick={clear}>Isprazni korpu</button></div>}
    {!checkout && <>
      {quote && !blocked && <Link className="cta" href="/porucivanje">Nastavi na poručivanje <Icon name="arrow"/></Link>}
      {!quote && !pending && !retry && <div className="cart-empty"><Icon name="cart"/><p>Korpa je prazna.</p>
        <Link className="cta" href="/proizvodi">Pregledaj proizvode <Icon name="arrow"/></Link></div>}
    </>}
  </div>
}
