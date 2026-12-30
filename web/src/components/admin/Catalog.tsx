'use client'

import { useState, useEffect, type ReactNode } from 'react'
import Link from 'next/link'
import type { Category, Product } from '@/payload-types'
import { prices } from '@/commerce/pricing'
import { ProductPrice } from '../common'
import { Logo } from '../Brand'
import { Editor, type Edit } from './Editor'
import { Glyph, Picture, Status } from './Parts'
import { Visibility } from './Visibility'
import { Bulk } from './Bulk'
import { QuickControls, useProductActions } from './ProductActions'
import { idOf, idsOf, normalize, published, toggle, type Photo, type Shelf } from './data'

type Flags = Pick<Product,'id'|'available'|'hiddenFromStore'>
type Props = { categoryView: boolean, seoView:boolean, indexing:boolean, categories: Category[], products: Product[], publishedProducts:Flags[], photos: Photo[], initialCategory: number, received:number }
const size = 20
const routes = '/admin/collections/'
const replace = <T extends {id: number},>(items: T[], item: T) => [item, ...items.filter(x => x.id !== item.id)]

export function Shell({ categoryView, orderView, homeView, seoView, received, children }: { categoryView?: boolean, orderView?: boolean, homeView?: boolean, seoView?:boolean, received?:number, children: ReactNode }) {
  const [open, setOpen] = useState(false)
  return <div className="ot-panel" onKeyDown={e => { if (e.key === 'Escape') setOpen(false) }}>
    {open && <button className="ot-shade" onClick={() => setOpen(false)} aria-label="Zatvori meni" />}
    <aside className={open ? 'open' : ''}>
      <Link prefetch={false} className="ot-brand" href="/admin"><Logo/></Link>
      <nav>
        <small>Prodavnica</small>
        <Link prefetch={false} aria-current={!categoryView && !orderView && !homeView && !seoView ? 'page' : undefined} href={routes + 'products'}><Glyph name="box"/>Proizvodi</Link>
        <Link prefetch={false} aria-current={categoryView ? 'page' : undefined} href={routes + 'categories'}><Glyph name="grid"/>Kategorije</Link>
        <Link prefetch={false} aria-current={orderView ? 'page' : undefined} href={routes + 'orders'}><Glyph name="bag"/>Porudžbine
          {!!received && <b className="ot-inbox" title="Čekaju potvrdu">{received}</b>}
        </Link>
        <small>Sadržaj</small>
        <Link prefetch={false} aria-current={seoView ? 'page' : undefined} href="/admin/seo"><Glyph name="search"/>SEO i vidljivost</Link>
        <Link prefetch={false} aria-current={homeView ? 'page' : undefined} href="/admin/naslovna"><Glyph name="home"/>Naslovna strana</Link>
        <Link prefetch={false} href={routes + 'media'}><Glyph name="photo"/>Fotografije</Link>
        <Link prefetch={false} href={routes + 'posts'}><Glyph name="text"/>Blog</Link>
        <Link prefetch={false} href="/admin/globals/about"><Glyph name="text"/>O nama</Link>
        <Link prefetch={false} href="/admin/globals/contact"><Glyph name="mail"/>Kontakt</Link>
        <Link prefetch={false} href="/admin/globals/delivery"><Glyph name="truck"/>Dostava i plaćanje</Link>
        <Link prefetch={false} href="/admin/globals/policies"><Glyph name="text"/>Pravila kupovine</Link>
        <Link prefetch={false} href="/admin/globals/faq"><Glyph name="question"/>Česta pitanja</Link>
        <small>Podešavanja</small>
        <Link prefetch={false} href={routes + 'users'}><Glyph name="user"/>Administratori</Link>
      </nav>
      <div className="ot-account"><Link prefetch={false} href="/admin/account"><b>OT</b> Moj nalog</Link>
        <Link prefetch={false} href="/admin/logout" title="Odjavi se" aria-label="Odjavi se"><Glyph name="exit"/></Link></div>
    </aside>
    <main>
      <div className="ot-bar">
        <button aria-label="Otvori meni" aria-expanded={open} onClick={() => setOpen(true)}><Glyph name="menu"/></button>
        <span>{homeView || seoView ? 'Sadržaj' : 'Prodavnica'}</span><Glyph name="next"/>{seoView ? 'SEO i vidljivost' : homeView ? 'Naslovna strana' : orderView ? 'Porudžbine' : categoryView ? 'Kategorije' : 'Proizvodi'}
        <a href="/" target="_blank" rel="noopener">Pogledaj sajt <Glyph name="external"/></a>
      </div>
      <div className="ot-body">{children}</div>
    </main>
  </div>
}
export function Catalog(props: Props) {
  const { categoryView } = props
  const [products, setProducts] = useState(props.products)
  const [live, setLive] = useState(() => new Map(props.publishedProducts.map(p=>[p.id,p])))
  const [categories, setCategories] = useState(props.categories)
  const [photos, setPhotos] = useState(props.photos)
  const [query, search] = useState('')
  const [category, filter] = useState(props.initialCategory)
  const [tab, switchTab] = useState(0)
  const [sort, order] = useState('recent')
  const [page, go] = useState(1)
  const [selected, select] = useState<number[]>([])
  const [editor, edit] = useState<Edit>()
  const [serial, resetForm] = useState(0)
  const [bulk, organize] = useState(false)
  const [note, notify] = useState('')
  const {request,busy,feedback}=useProductActions((docs,deleted,completed,action)=>{
    const changed = new Map(docs.map(p=>[p.id,p]))
    setProducts(items=>items.filter(p=>!deleted.includes(p.id)).map(p=>changed.get(p.id) ?? p))
    setLive(previous=>{
      const next=new Map(previous)
      for (const id of deleted) next.delete(id)
      for (const p of docs) {
        const current=next.get(p.id)
        if (current) next.set(p.id,action==='hide'||action==='show'
          ? {...current,hiddenFromStore:p.hiddenFromStore} : {...current,available:p.available})
      }
      return next
    })
    select(ids=>ids.filter(id=>!deleted.includes(id) && !completed.includes(id)))
  },notify)
  useEffect(() => {
    if (!note) return
    const timer = setTimeout(() => notify(''), 3800)
    return () => clearTimeout(timer)
  }, [note])
  const shelf: Shelf = {
    categories, photos: new Map(photos.map(p => [p.id, p])),
    addPhoto: p => setPhotos(items => replace(items, p)),
    addCategory: c => setCategories(items => replace(items, c)),
  }
  const matches = products.filter(p => (!category || idsOf(p).includes(category)) &&
    normalize([p.title,p.sku].join(' ')).includes(normalize(query)))
  const group = (p:Product) => !live.has(p.id) ? 3 : live.get(p.id)?.hiddenFromStore ? 2 : 1
  const sorted = matches.filter(p => !tab || tab === group(p)).sort((a,b) => {
    if (sort === 'name') return (a.title || '').localeCompare(b.title || '', 'sr-Latn')
    if (sort === 'cheap') return (prices(a).price || 0) - (prices(b).price || 0)
    if (sort === 'expensive') return (prices(b).price || 0) - (prices(a).price || 0)
    // Server već vraća poslednje izmene prve. Red ostaje na mestu dok korisnik menja prekidače.
    return 0
  })
  const last = Math.max(1, Math.ceil(sorted.length / size))
  const current = Math.min(page, last)
  const start = (current - 1) * size
  const visible = sorted.slice(start, start + size)
  const all = visible.length > 0 && visible.every(p => selected.includes(p.id))
  const labels = new Map(categories.map(c => [c.id, c.title]))
  function reset() { go(1); select([]) }
  function clear() { reset(); search(''); filter(0); switchTab(0); order('recent') }
  const chosen=products.filter(p=>selected.includes(p.id))
  function update(p: Product) {
    setProducts(items => replace(items, p))
    if (published(p)) setLive(items=>new Map(items).set(p.id,{id:p.id,available:p.available,hiddenFromStore:p.hiddenFromStore}))
  }
  return <Shell categoryView={categoryView} seoView={props.seoView} received={props.received}>
    {props.seoView ? <Visibility products={products} shelf={shelf} live={live} indexing={props.indexing}
      edit={item=>edit({item,seo:true})}/> : <>
    <div className="ot-title"><h1>{categoryView ? 'Kategorije' : 'Proizvodi'}</h1>
      <button className="primary" disabled={busy} onClick={() => edit({ selected: category ? [category] : [] })}>
        <Glyph name="plus"/>{categoryView ? 'Dodaj kategoriju' : 'Dodaj proizvod'}</button>
    </div>
    {categoryView ? <>
      <div className="ot-search"><Glyph name="search"/><input type="search" placeholder="Pretraži kategorije" value={query} onChange={e => search(e.target.value)}/></div>
      <div className="ot-cards">
        {categories.filter(c => normalize(c.title || '').includes(normalize(query))).map(c => {
          const count = products.filter(p => idsOf(p).includes(c.id)).length
          return <article key={c.id}>
            <a className="ot-cover" href={routes + 'products?category=' + c.id} aria-label={'Prikaži proizvode — ' + c.title}>
              <Picture photo={shelf.photos.get(idOf(c.image))}/><Status live={published(c)}/>
            </a>
            <footer>
              <a href={routes + 'products?category=' + c.id}><strong>{c.title || 'Bez naziva'}</strong>
                <span>Prikaži proizvode ({count}) <Glyph name="next"/></span></a>
              <button aria-label={'Uredi ' + c.title} title={'Uredi ' + c.title} onClick={() => edit({ item: c })}><Glyph name="edit"/></button>
            </footer>
          </article>
        })}
        <button className="ot-add" onClick={() => edit({})}><Glyph name="plus"/>Nova kategorija</button>
      </div>
    </> : <>
      <div className="ot-tabs">
        {['Svi proizvodi','Vidljivi','Sakriveni','Nacrti'].map((t,i) =>
          <button aria-pressed={tab === i} key={t} onClick={() => { switchTab(i); reset() }}>
            {t}<b>{i ? matches.filter(p=>group(p)===i).length : matches.length}</b></button>)}
      </div>
      <div className="ot-controls">
        <div className="ot-search"><Glyph name="search"/><input type="search" placeholder="Pretraži po nazivu ili šifri" value={query} onChange={e => { search(e.target.value); reset() }}/></div>
        <div><Glyph name="grid"/><select aria-label="Filter kategorija" value={category} onChange={e => { filter(Number(e.target.value)); reset() }}>
          <option value={0}>Sve kategorije</option>
          {categories.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}
        </select><Glyph name="down"/></div>
        <div><Glyph name="sort"/><select aria-label="Redosled" value={sort} onChange={e => { order(e.target.value); go(1) }}>
          <option value="recent">Poslednje izmene</option><option value="name">Naziv A–Ž</option>
          <option value="cheap">Najniža cena</option><option value="expensive">Najviša cena</option>
        </select><Glyph name="down"/></div>
      </div>
      {selected.length > 0 && <div className="ot-selection"><strong>Označeno ({chosen.length})</strong>
        <button disabled={busy} onClick={() => organize(true)}><Glyph name="grid"/>Razvrstaj</button>
        <button disabled={busy} onClick={()=>request('enable',chosen,true)}>Dostupno</button>
        <button disabled={busy} onClick={()=>request('disable',chosen,true)}>Nedostupno</button>
        <button disabled={busy} className="ot-remove" onClick={()=>request('delete',chosen,true)}><Glyph name="trash"/>Obriši</button>
        <button disabled={busy} aria-label="Poništi izbor" onClick={() => select([])}><Glyph name="close"/></button>
      </div>}
      {feedback}
      <div className="ot-table" aria-busy={busy}>
        <div className="ot-row ot-head">
          <input type="checkbox" checked={all} aria-label="Označi stranicu" disabled={!visible.length}
            onChange={() => select(all ? selected.filter(id => !visible.some(p => p.id === id)) : [...new Set([...selected,...visible.map(p => p.id)])])}/>
          <span>Proizvod</span><span>Kategorije</span><span>Cena</span><span>Dostupnost</span><span>Na sajtu</span><span>Radnje</span>
        </div>
        {visible.map(p => <div className={'ot-row' + (selected.includes(p.id) ? ' chosen' : '')} key={p.id}>
          <input type="checkbox" checked={selected.includes(p.id)} aria-label={'Označi ' + p.title} onChange={() => select(toggle(selected,p.id))}/>
          <button className="ot-name" disabled={busy} onClick={() => edit({item:p})}>
            <span><Picture photo={shelf.photos.get(idOf(p.image))}/></span>
            <strong>{p.title || 'Bez naziva'}<small>{p.sku || 'Bez šifre'}</small>
              {!published(p) && live.has(p.id) && <small className="ot-pending">Izmene u nacrtu</small>}</strong>
          </button>
          <div className="ot-tags">{idsOf(p).map(id => <span key={id}>{labels.get(id) || 'Bez naziva'}</span>)}</div>
          <strong>{p.price ? <ProductPrice item={prices(p)}/> : '—'}</strong>
          <QuickControls item={{...p,...live.get(p.id)}} busy={busy} request={request} hasPublicVersion={live.has(p.id)}/>
          <div className="ot-actions">
            <button disabled={busy} title={'Kopiraj ' + p.title} aria-label={'Kopiraj ' + p.title} onClick={() => edit({item:p,copy:true})}><Glyph name="copy"/></button>
            <button disabled={busy} title={'Uredi ' + p.title} aria-label={'Uredi ' + p.title} onClick={() => edit({item:p})}><Glyph name="edit"/></button>
            <button disabled={busy} className="ot-remove" title={'Obriši '+p.title} aria-label={'Obriši '+p.title} onClick={()=>request('delete',[p])}><Glyph name="trash"/></button>
          </div>
        </div>)}
        {!visible.length && <div className="ot-empty">Nema proizvoda u ovom prikazu.<button onClick={clear}>Poništi filtere</button></div>}
        {!!visible.length && <footer>{start + 1}–{start + visible.length} od {sorted.length}
          <button disabled={current === 1} aria-label="Prethodna strana" onClick={() => go(current - 1)}><Glyph name="prev"/></button>
          {current} / {last}
          <button disabled={current === last} aria-label="Sledeća strana" onClick={() => go(current + 1)}><Glyph name="next"/></button>
        </footer>}
      </div>
      {bulk && <Bulk categories={categories} products={products.filter(p => selected.includes(p.id))}
        close={() => organize(false)} update={update} done={msg => { notify(msg); organize(false); reset() }}/>}
    </>}
    </>}
    {editor && <Editor key={serial} {...editor} product={!categoryView} shelf={shelf} close={() => edit(undefined)}
      done={(doc, next) => {
        if (categoryView) shelf.addCategory(doc)
        else update(doc as Product)
        if (!editor.item || editor.copy) clear()
        if (!published(doc) && !categoryView && !live.has(doc.id)) { switchTab(3); reset() }
        else if (tab && published(doc) && !categoryView) { switchTab((doc as Product).hiddenFromStore ? 2 : 1); reset() }
        notify(doc.title + (published(doc) ? ' — objavljeno' : ' — sačuvan nacrt'))
        resetForm(n => n + 1)
        edit(next ? { selected: idsOf(doc as Product) } : undefined)
      }}/>}
    {note && <div className="ot-note" role="status"><Glyph name="check"/>{note}</div>}
  </Shell>
}
