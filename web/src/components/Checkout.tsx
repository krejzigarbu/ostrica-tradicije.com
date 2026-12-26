'use client'

import Link from 'next/link'
import { useRef, useState } from 'react'
import { CartSummary, useCart, type Receipt } from './Cart'
import { Icon, price } from './common'
import { validPhone } from '@/commerce/model'

export function Checkout({emailEnabled}:{emailEnabled:boolean}) {
  const cart = useCart()
  const [receipt, setReceipt] = useState<Receipt>()
  const summary = useRef<HTMLDivElement>(null)
  if (receipt && !cart.count) return <section className="checkout checkout-result" role="status">
    <div className="checkout-check"><Icon name="check"/></div>
    <div className="kicker"><b className="mark"/>Porudžbina {receipt.reference}</div>
    <h1>Porudžbina je <em>primljena</em></h1>
    <p>Sačuvaj broj porudžbine. Prijem je evidentiran i čeka potvrdu prodavca.</p>
    <strong>Za plaćanje pouzećem · {price(receipt.total)}</strong>
    {!emailEnabled && <small>Probna porudžbina · Bez isporuke i slanja imejla</small>}
    <Link className="cta" href="/proizvodi">Povratak u katalog <Icon name="arrow"/></Link>
  </section>
  if (!cart.count && !cart.pending) return <section className="checkout checkout-result">
    <div className="kicker"><b className="mark"/>Oštrica Tradicije</div>
    <h1>Korpa je <em>prazna</em></h1>
    <Link className="cta" href="/proizvodi">Pregledaj proizvode <Icon name="arrow"/></Link>
  </section>

  return <section className="checkout">
    <Link className="checkout-back" href="/proizvodi"><Icon name="back"/> Nazad na proizvode</Link>
    <h1>Tvoja <em>porudžbina</em></h1>
    {!emailEnabled && <p className="checkout-demo">Probna kupovina bez isporuke. Koristi samo izmišljene podatke.</p>}
    <form onSubmit={async e => {
      e.preventDefault()
      const phone = e.currentTarget.elements.namedItem('phone') as HTMLInputElement
      if (!validPhone(phone.value)) {
        phone.setCustomValidity('Proveri broj telefona. Unesi od 8 do 15 cifara.')
        phone.reportValidity()
        return
      }
      const result = await cart.submit(new FormData(e.currentTarget))
      if (result) {
        setReceipt(result)
        window.scrollTo({top:0,behavior:'instant'})
      } else requestAnimationFrame(()=>summary.current?.querySelector('[role=alert]')?.scrollIntoView({block:'center'}))
    }}>
      <fieldset disabled={cart.sending}>
        <h2>Podaci za dostavu</h2>
        <div className="checkout-fields">
          <label>Ime i prezime<input required autoComplete="name" name="name" minLength={2} maxLength={100} placeholder="Ime i prezime primaoca"/></label>
          <label>Telefon<input required type="tel" name="phone" autoComplete="tel" placeholder="06x xxx xxxx"
            onInput={event => event.currentTarget.setCustomValidity('')} minLength={8} maxLength={30}/></label>
          <label className="wide">Ulica i broj<input required name="street" autoComplete="street-address" placeholder="Ulica, kućni broj, ulaz i stan" minLength={3} maxLength={180}/></label>
          <label>Mesto<input required autoComplete="address-level2" name="city" minLength={2} maxLength={80} placeholder="Grad ili naselje"/></label>
          <label>Poštanski broj<input required autoComplete="postal-code" name="postal" inputMode="numeric" pattern="[0-9]{5}" title="Unesi pet cifara" maxLength={5} placeholder="11000"/></label>
          <label className="wide">Imejl <span>· opciono{emailEnabled && ', za potvrdu prijema'}</span><input autoComplete="email" type="email" name="email" maxLength={180} placeholder="ime@primer.test"/></label>
        </div>
        <details className="checkout-note">
          <summary><Icon name="plus"/>Napomena za prodavca</summary>
          <textarea name="note" aria-label="Napomena za prodavca" rows={3} maxLength={500} placeholder="Dodatne informacije za dostavu"/>
        </details>
        <div className="checkout-methods">
          <div><Icon name="truck"/><div><strong>Kurirska dostava</strong><span>Na adresu u Srbiji</span></div></div>
          <div><Icon name="cash"/><div><strong>Plaćanje pouzećem</strong><span>Prilikom preuzimanja</span></div></div>
        </div>
      </fieldset>
      <div className="checkout-review" ref={summary}>
        <h2>Pregled porudžbine</h2>
        <CartSummary checkout/>
        <p className="checkout-policies">Pre slanja pogledaj <a href="/uslovi-kupovine" target="_blank" rel="noopener">uslove kupovine</a>, <a href="/reklamacije-i-povracaj" target="_blank" rel="noopener">reklamacije i povraćaj</a> i <a href="/politika-privatnosti" target="_blank" rel="noopener">politiku privatnosti</a>.</p>
        <button type="submit" disabled={cart.blocked} className="cta">
          {cart.sending ? 'Slanje…' : cart.pending ? 'Provera…' : 'Pošalji porudžbinu'}<Icon name="arrow"/>
        </button>
      </div>
    </form>
  </section>
}
