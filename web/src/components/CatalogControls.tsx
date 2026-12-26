'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useRef, useState, useTransition, type ReactNode } from 'react'
import { catalogURL, productCount, sortNames, type CatalogGroup, type CatalogOptions } from '@/catalog-options'
import { Icon, price } from './common'

type Filters = {
  slug: string
  groups: CatalogGroup[]
  options: CatalogOptions
  ceiling: number
}
type Navigate = (href: string) => void
const clear = {q:'',min:0,max:undefined,available:false}

function FilterForm({slug,groups,options,ceiling,navigate,drawer}: Filters & {navigate:Navigate, drawer?: boolean}) {
  const [category, choose] = useState(slug)
  const [from, setFrom] = useState(String(options.min))
  const [to, setTo] = useState(options.max?.toString() || '')
  const [available, setAvailable] = useState(options.available)
  const maxPrice = Math.max(ceiling,options.min,options.max || 0)
  const low = Number(from)
  const high = to === '' ? Math.max(low,maxPrice) : Number(to)
  const invalid = low > high
  const changes = {min:low,max:to === '' ? undefined : high,available}
  const href = catalogURL(category,options,changes)
  const lower = Math.min(low,maxPrice)
  const upper = Math.min(high,maxPrice)
  return <form className="catalog-form" onSubmit={event => {
    event.preventDefault()
    if (!invalid) navigate(href)
  }}>
    <details open>
      <summary>Kategorije <Icon name="down"/></summary>
      <div className="catalog-groups">
        {groups.map(c => drawer ?
          <button key={c.slug} type="button" aria-pressed={category === c.slug} onClick={() => choose(c.slug)}>
            {c.title}<span>{c.count}</span>
          </button> :
          <Link key={c.slug} href={catalogURL(c.slug,options)} aria-current={category === c.slug ? 'page' : undefined}>
            {c.title}<span>{c.count}</span>
          </Link>)}
      </div>
    </details>
    <details open>
      <summary>Cena <Icon name="down"/></summary>
      <div className="catalog-slider">
        <div><i style={{left:lower / maxPrice * 100 + '%',right:(1-upper / maxPrice) * 100 + '%'}}/></div>
        <input type="range" aria-label="Donja granica cene" min={0} max={maxPrice} value={lower}
          style={{zIndex: lower === 0 ? 0 : 1}}
          onChange={e => setFrom(String(Math.min(+e.target.value,upper)))}/>
        <input type="range" aria-label="Gornja granica cene" min={0} max={maxPrice} value={upper}
          onChange={e => setTo(+e.target.value === maxPrice ? '' : String(Math.max(+e.target.value,lower)))}/>
      </div>
      <div className="catalog-values">
        <label><input type="number" aria-label="Cena od" min={0} max={999999999999} inputMode="numeric" value={from}
          placeholder="0" onChange={e => setFrom(e.target.value)}/>RSD</label>
        <span>–</span>
        <label><input type="number" aria-label="Cena do" min={0} max={999999999999} inputMode="numeric" value={to}
          placeholder={String(maxPrice)} onChange={e => setTo(e.target.value)}/>RSD</label>
      </div>
      {invalid && <p role="alert">Donja cena mora biti manja ili jednaka gornjoj.</p>}
    </details>
    <label className="catalog-toggle">Samo dostupni
      <input type="checkbox" role="switch" checked={available} onChange={e => setAvailable(e.target.checked)}/>
      <i/>
    </label>
    <div className="catalog-apply">
      <button className="cta" disabled={invalid}>Primeni filtere <Icon name="arrow"/></button>
      {drawer && <button type="button" className="catalog-reset" onClick={() => navigate(catalogURL('',options,clear))}>Poništi sve</button>}
    </div>
  </form>
}

export function CatalogControls(props: Filters & {total:number, children:ReactNode}) {
  const {slug,options,total,children} = props
  const router = useRouter()
  const [pending, start] = useTransition()
  const modal = useRef<HTMLDialogElement>(null)
  const [open, show] = useState(false)
  const {q,min,max,available,order,list,page} = options
  const current = catalogURL(slug, options, {page})
  const reset = catalogURL(slug, options, clear)
  const filterCount = Number(!!min || max !== undefined) + Number(available)
  const navigate = (href: string) => {
    modal.current?.close()
    start(() => router.push(href,{scroll:false}))
  }
  const pills = [
    ...(q ? [{label:'„' + q + '“',change:{q:''}}] : []),
    ...(min || max !== undefined ? [{
      label:max === undefined ? 'Od ' + price(min) : min ? min.toLocaleString('sr-Latn-RS') + ' – ' + price(max) : 'Do ' + price(max),
      change:{min:0,max:undefined},
    }] : []),
    ...(available ? [{label:'Samo dostupni',change:{available:false}}] : []),
  ]

  return <div className="catalog-content" id="rezultati" aria-busy={pending}>
    <aside className="catalog-side">
      <div className="catalog-side-title"><Icon name="sliders"/>Filteri
        {!!pills.length && <Link href={reset} scroll={false}>Poništi</Link>}
      </div>
      <FilterForm key={current} {...props} navigate={navigate}/>
    </aside>
    <div className="catalog-results">
      <div className="catalog-bar">
        <strong role="status">{productCount(total)}</strong>
        <form className="catalog-search" key={current} role="search" onSubmit={event => {
          event.preventDefault()
          const term = String(new FormData(event.currentTarget).get('q') || '').trim()
          navigate(catalogURL(slug,options,{q:term}))
        }}>
          <button aria-label="Pokreni pretragu"><Icon name="search"/></button>
          <input type="search" name="q" defaultValue={q} maxLength={80} placeholder="Naziv ili šifra" aria-label="Pretraži ponudu"/>
        </form>
        <button className="catalog-mobile" onClick={() => {show(true);modal.current?.showModal()}}>
          <Icon name="sliders"/>Filteri {filterCount > 0 && <b>{filterCount}</b>}
        </button>
        <div className="catalog-sort">
          <Icon name="sort"/>
          <select aria-label="Sortiraj proizvode" value={order} onChange={event =>
            navigate(catalogURL(slug,options,{order:event.target.value as CatalogOptions['order']}))}>
            {Object.entries(sortNames).map(([id,label]) => <option value={id} key={id}>{label}</option>)}
          </select>
          <Icon name="down"/>
        </div>
        <div className="catalog-views">
          <Link href={catalogURL(slug,options,{list:false,page})} scroll={false} aria-label="Prikaz u mreži" aria-current={!list ? 'true' : undefined}><Icon name="grid"/></Link>
          <Link href={catalogURL(slug,options,{list:true,page})} scroll={false} aria-label="Prikaz u listi" aria-current={list ? 'true' : undefined}><Icon name="rows"/></Link>
        </div>
      </div>
      {!!pills.length && <div className="catalog-active">
        {pills.map(({label,change}) => <Link key={label} href={catalogURL(slug,options,change)} scroll={false} aria-label={'Ukloni filter ' + label}>
          {label}<Icon name="close"/>
        </Link>)}
        <Link href={reset} scroll={false}>Poništi sve</Link>
      </div>}
      <div className={list ? 'catalog-items as-list' : 'catalog-items'} key={current}>
        {children}
      </div>
    </div>
    <dialog ref={modal} onClose={() => show(false)} aria-label="Filteri kataloga" className="catalog-dialog">
      <div className="catalog-side-title"><Icon name="sliders"/>Filteri
        <button className="round" aria-label="Zatvori filtere" onClick={() => modal.current?.close()}><Icon name="close"/></button>
      </div>
      {open && <FilterForm {...props} navigate={navigate} drawer/>}
    </dialog>
  </div>
}
