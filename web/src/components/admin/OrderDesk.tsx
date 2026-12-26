'use client'

import { useState, useEffect, useRef } from 'react'
import type { Order } from '@/payload-types'
import { states, transitions, payments, type QuotedLine, type Event, type State, type Payment } from '@/commerce/model'
import { findOrders, processOrder, readMail, repeatMail } from '@/commerce/manage'
import { price } from '../common'
import { Shell } from './Catalog'
import { Glyph, Modal, Picture } from './Parts'
import './orders.css'

const date = (s:string) => new Date(s).toLocaleString('sr-Latn-RS',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'})
type Result = Awaited<ReturnType<typeof findOrders>>

type ListedOrder = Omit<Order,'previews'>

const mailLabels = {pending:'Čeka slanje',sending:'Slanje u toku',sent:'Resend je prihvatio poruku',failed:'Slanje nije potvrđeno'}

function OrderMail({id}:{id:number}) {
  const [data,setData] = useState<Awaited<ReturnType<typeof readMail>>>()
  const [expanded,expand] = useState(false)
  const [busy,setBusy] = useState(false)
  const [error,setError] = useState('')
  const [revision,reload] = useState(0)
  useEffect(()=>{
    if (!expanded || busy) return
    let stale = false
    let timer:ReturnType<typeof setTimeout>
    async function refresh() {
      try {
        const info = await readMail(id)
        if (stale) return
        setData(info)
        if (info.messages.some(({job})=>job?.state==='pending' || job?.state==='sending')) {
          timer=setTimeout(refresh,10000)
        }
      } catch {if (!stale) setError('Pregled nije dostupan. Proveri vezu i prijavu.')}
    }
    void refresh()
    return ()=>{stale=true;clearTimeout(timer)}
  },[id,expanded,busy,revision])
  async function repeat(slot:number,generation:number) {
    if (busy || !window.confirm('Ponovo poslati originalnu poruku na '+data?.messages[slot].message.to+'? Proveri prethodno slanje jer primalac može dobiti još jednu kopiju.')) return
    setBusy(true)
    setError('')
    try {await repeatMail(id,slot,generation)}
    catch {setError('Pokušaj nije potvrđen. Osveži stanje pre novog slanja.')}
    finally {setBusy(false)}
  }
  return <details className="od-mail" onToggle={e=>expand(e.currentTarget.open)}>
    <summary>Imejlovi porudžbine <Glyph name="down"/></summary>
    {expanded && <>
      {error && <p role="alert">{error}</p>}
      {!data && !error && <p>Učitavanje…</p>}
      {data?.messages.map(({message,job},slot)=><div className="od-event" key={slot}>
        <b>{slot===0?'Prodavac':'Kupac'} · {message.to}</b>
        <small>{message.subject}</small>
        <strong className={job?.state}>{job ? mailLabels[job.state] : 'Lokalni pregled · bez slanja'}</strong>
        {job && <small>Broj pokušaja · {job.attempts}
          {job.accepted_at && ' · '+date(new Date(job.accepted_at).toISOString())}
          {job.problem && ' · '+job.problem}
          {job.state==='pending' && ' · Zakazano za '+date(new Date(job.due_at).toISOString())}
        </small>}
        {job && data.enabled && (job.state==='sent' || job.state==='failed') &&
          <button disabled={busy} onClick={()=>repeat(slot,job.generation)}>Pošalji ponovo</button>}
        {message.html ? <iframe sandbox="" title={'Pregled za '+(slot?'kupca':'prodavca')} srcDoc={message.html}/> : <p>{message.text}</p>}
      </div>)}
      {data?.messages.length===1 && <p>Kupac nije ostavio imejl.</p>}
      {(error || data?.enabled) && <button disabled={busy} onClick={()=>{setError('');reload(n=>n+1)}}>Osveži stanje</button>}
    </>}
  </details>
}

function Details({order,close,saved}:{order:ListedOrder,close:()=>void,saved:(o:Order)=>void}) {
  const [status,setStatus] = useState(order.status)
  const [payment,setPayment] = useState(order.payment)
  const [tracking,setTracking] = useState(order.tracking || '')
  const [note,setNote] = useState(order.internalNote || '')
  const [pending,setPending] = useState(false)
  const [error,setError] = useState('')
  const changed = status !== order.status || payment !== order.payment || tracking !== (order.tracking || '') || note !== (order.internalNote || '')
  const options = [order.status,...transitions[order.status]]
  const lines = order.lines as QuotedLine[]
  async function save() {
    if (pending || !changed) return
    if (status !== order.status && ['cancelled','returned'].includes(status) &&
      !window.confirm('Promeni status porudžbine ' + order.reference + ' u „' + states[status] + '“?')) return
    setPending(true)
    setError('')
    try {
      const response = await processOrder({id:order.id,updatedAt:order.updatedAt,status,payment,tracking,internalNote:note})
      if (response.doc) saved(response.doc)
      else setError(response.error || 'Čuvanje nije uspelo.')
    } catch {setError('Čuvanje nije uspelo. Proveri vezu i prijavu.')}
    finally {setPending(false)}
  }
  return <Modal title={'Porudžbina ' + order.reference} close={()=>{
    if (!pending && (!changed || window.confirm('Zatvori bez čuvanja izmena?'))) close()
  }}>
    <div className="ot-scroll od-detail">
      <div className="od-section"><div className="od-between"><h3>Podaci za dostavu</h3><time>{date(order.createdAt)}</time></div>
        <strong>{order.name}</strong>
        <p>{order.street}, {order.postal} {order.city}</p>
        <div className="od-contact"><a href={'tel:'+order.phone}>{order.phone}</a>
          {order.email && <a href={'mailto:'+order.email}>{order.email}</a>}</div>
        {order.note && <p className="od-note">Napomena kupca — {order.note}</p>}
      </div>
      <div className="od-section">
        <h3>Artikli</h3>
        {lines.map(l=><div className="od-line" key={l.id}>
          <span><Picture photo={l.image ? {id:l.id,alt:l.title,url:l.image.src} : undefined}/></span>
          <div><b>{l.title}</b><small>{l.sku} · {l.quantity} × {price(l.price)}</small></div>
          <b>{price(l.quantity*l.price)}</b>
        </div>)}
        <div className="od-between">Kurirska dostava {order.testRate && '(probna tarifa)'}<b>{order.shipping ? price(order.shipping) : 'Besplatna'}</b></div>
        <div className="od-between od-money">Pouzećem <b>{price(order.total)}</b></div>
      </div>
      <fieldset disabled={pending}>
        <div className="ot-pair">
          <label>Status porudžbine<select value={status} onChange={e=>setStatus(e.target.value as State)}>
            {options.map(key=><option value={key} key={key}>{states[key]}</option>)}
          </select></label>
          <label>Naplata<select value={payment} onChange={e=>setPayment(e.target.value as Payment)}>
            {Object.entries(payments).map(([key,label])=><option key={key} value={key}>{label}</option>)}
          </select></label>
        </div>
        <label>Broj pošiljke<input placeholder="Broj koji dodeli kurirska služba" value={tracking} maxLength={100} onChange={e=>setTracking(e.target.value)}/></label>
        <label>Interna beleška<textarea rows={2} value={note} placeholder="Vidi samo osoblje prodavnice" maxLength={1500} onChange={e=>setNote(e.target.value)}/></label>
      </fieldset>
      <details><summary>Istorija izmena <Glyph name="down"/></summary>
        {[...(order.history as Event[])].reverse().map((event,i)=><div className="od-event" key={i}>
          {event.change}<small>{date(event.at)} · {event.actor}</small>
        </div>)}
      </details>
      <OrderMail id={order.id}/>
    </div>
    {error && <div role="alert">{error}</div>}
    <footer><button disabled={!changed || pending} className="primary" onClick={save}><Glyph name="check"/>{pending?'Čuvanje…':'Sačuvaj izmene'}</button></footer>
  </Modal>
}

export function OrderDesk({reference=''}:{reference?:string}) {
  const [text,search] = useState(reference)
  const initial = useRef(reference)
  const [tab,filter] = useState('')
  const [unpaid,pendingOnly] = useState(false)
  const [result,setResult] = useState<Result>()
  const [revision,reload] = useState(0)
  const [page,go] = useState(1)
  const [selected,open] = useState<ListedOrder>()
  const [error,report] = useState('')
  const [note,notify] = useState('')
  useEffect(()=>{
    let stale = false
    const fetchOrders = async () => {
      try {
        const response = await findOrders(text,tab,unpaid,page)
        if (stale) return
        if (page>1 && page>response.pages) {go(Math.max(1,response.pages));return}
        setResult(response)
        if (initial.current) {
          const order = response.docs.find(o=>o.reference===initial.current)
          if (order && text===initial.current) open(order)
          initial.current = ''
        }
        report('')
      } catch {if (!stale) report('Proveri vezu ili se prijavi ponovo.')}
    }
    const timer = setTimeout(fetchOrders,200)
    const poll = setInterval(()=>{if (!document.hidden) void fetchOrders()},30000)
    return ()=>{stale=true;clearTimeout(timer);clearInterval(poll)}
  },[text,tab,unpaid,page,revision])
  useEffect(()=>{
    if(!note) return
    const timer=setTimeout(()=>notify(''),3300)
    return ()=>clearTimeout(timer)
  },[note])
  return <Shell orderView received={result?.received}>
    <div className="ot-title"><h1>Porudžbine</h1>
      <button className="od-refresh" onClick={()=>reload(n=>n+1)}><Glyph name="refresh"/>Osveži</button>
    </div>
    <div className="ot-tabs od-tabs">
      <button aria-pressed={!tab} onClick={()=>{filter('');go(1)}}>Sve</button>
      {Object.entries(states).map(([key,label])=><button aria-pressed={tab===key} key={key} onClick={()=>{filter(key);go(1)}}>
        {label}{key==='received' && !!result?.received && <b>{result.received}</b>}</button>)}
    </div>
    <div className="od-tools">
      <div className="ot-search"><Glyph name="search"/><input type="search" aria-label="Pretraži porudžbine" placeholder="Broj, kupac, telefon, mesto ili pošiljka" value={text} onChange={e=>{search(e.target.value);go(1)}}/></div>
      <select className="od-select" aria-label="Filtriraj po statusu" value={tab} onChange={e=>{filter(e.target.value);go(1)}}>
        <option value="">Svi statusi</option>
        {Object.entries(states).map(([key,label])=><option key={key} value={key}>{label}{key==='received' && result?.received ? ' ('+result.received+')':''}</option>)}
      </select>
      <label><input type="checkbox" checked={unpaid} onChange={e=>{pendingOnly(e.target.checked);go(1)}}/>Čeka naplatu</label>
    </div>
    {error && <p role="alert">{error}</p>}
    <div className="ot-table od-table">
      <div className="od-row od-head"><span>Porudžbina</span><span>Kupac</span><span>Ukupno</span><span>Status</span><span>Naplata</span><span/></div>
      {!result ? <div className="od-empty">Učitavanje…</div> : !result.docs.length ?
        <div className="od-empty"><Glyph name="bag"/><h2>{text||tab||unpaid ? 'Nema rezultata' : 'Još nema porudžbina'}</h2>
          <p>{text||tab||unpaid ? 'Promeni izbor ili pretragu.' : 'Nove porudžbine će se pojaviti ovde.'}</p>
          {(text||tab||unpaid) && <button onClick={()=>{filter('');search('');pendingOnly(false);go(1)}}>Poništi filtere</button>}
        </div> :
        result.docs.map(o=><button className="od-row" key={o.id} onClick={()=>open(o)}>
          <span>{o.reference}<small>{date(o.createdAt)}</small></span>
          <span>{o.name}<small>{o.city}</small></span>
          <span>{price(o.total)}</span>
          <span className={'od-status '+o.status}>{states[o.status]}</span>
          <span className="od-paid">{o.payment==='pending' && ['cancelled','returned'].includes(o.status) ? 'Bez naplate' : payments[o.payment]}</span>
          <Glyph name="next"/>
        </button>)}
      {result && !!result.docs.length && <footer>Ukupno {result.total}
        <button disabled={page===1} onClick={()=>go(n=>n-1)} aria-label="Prethodna strana"><Glyph name="prev"/></button>{page} / {result.pages}
        <button disabled={page>=result.pages} onClick={()=>go(n=>n+1)} aria-label="Sledeća strana"><Glyph name="next"/></button>
      </footer>}
    </div>
    {selected && <Details order={selected} close={()=>open(undefined)} saved={o=>{
      open(undefined);notify('Sačuvane izmene · '+o.reference);reload(n=>n+1)
    }}/>}
    {note && <div role="status" className="ot-note"><Glyph name="check"/>{note}</div>}
  </Shell>
}
