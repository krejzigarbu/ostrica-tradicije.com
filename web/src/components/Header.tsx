import { useEffect, useRef, useState } from 'react'
import Form from 'next/form'
import Link from 'next/link'
import { freeAbove } from '@/commerce/model'
import { BladeDrawing, Icon, Picture, price } from './common'
import { Brand, customerPages, type NavGroup } from './Navigation'

type Navigation = {
  path: string
  groups: NavGroup[]
}
type Props = Navigation & {
  count: number
  saved: number
  open: (view: 'menu' | 'search' | 'saved' | 'cart') => void
}

const pages = [
  ['/proizvodi', 'Svi proizvodi'],
  ['/blog', 'Blog'],
  ['/o-nama', 'O nama'],
  ['/kontakt', 'Kontakt'],
] as const

function PageLink({ href, label, path }: { href: string, label: string, path: string }) {
  const active = path === href || (href === '/blog' && path.startsWith('/blog/'))
    || (href === '/proizvodi' && path.startsWith('/noz/'))
  return <Link href={href} className={active ? 'current' : undefined}
    aria-current={path === href ? 'page' : undefined}>{label}<Icon name="up"/></Link>
}

function CategoryLinks({ groups, path }: Navigation) {
  return <div className="category-links">
    {groups.map(({ slug, title, image }) => {
      const href = '/kategorije/' + slug
      return <Link key={slug} href={href} aria-current={path === href ? 'page' : undefined}>
        {image && <span aria-hidden="true"><Picture photo={image}/></span>}
        {title}<Icon name="up"/>
      </Link>
    })}
  </div>
}

function DesktopCategories({ groups, path }: Navigation) {
  const [expanded, setExpanded] = useState(false)
  const holder = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!expanded) return
    const breakpoint = window.matchMedia('(max-width: 960px)')
    const dismiss = () => setExpanded(false)
    function outside(event: PointerEvent) {
      if (!holder.current?.contains(event.target as Node)) dismiss()
    }
    document.addEventListener('pointerdown', outside)
    breakpoint.addEventListener('change', dismiss)
    return () => {
      document.removeEventListener('pointerdown', outside)
      breakpoint.removeEventListener('change', dismiss)
    }
  }, [expanded])

  return <div ref={holder} className="category-picker"
    onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setExpanded(false) }}
    onKeyDown={event => {
      if (event.key === 'Escape' && expanded) {
        setExpanded(false)
        trigger.current?.focus()
      }
    }}>
    <button ref={trigger} aria-expanded={expanded} aria-controls="header-categories"
      className={path.startsWith('/kategorije/') ? 'current' : undefined}
      onClick={() => setExpanded(!expanded)}>Kategorije <Icon name="down"/></button>
    <div id="header-categories" hidden={!expanded} onClick={event => {
      if ((event.target as Element).closest('a')) setExpanded(false)
    }}>
      {expanded && <CategoryLinks groups={groups} path={path}/>}
    </div>
  </div>
}

export function Header({ path, groups, count, saved, open, initializing }: Props & { initializing: boolean }) {
  return <>
    <Link className="notice" id="vrh" href="/dostava-i-placanje">
      <Icon name="truck"/>Besplatna dostava za porudžbine preko {price(freeAbove)}<Icon name="chevron"/>
    </Link>
    <header className="store-header">
      <button className="icon menu-toggle" aria-label="Meni" aria-haspopup="dialog" disabled={initializing}
        onClick={() => open('menu')}><Icon name="menu"/></button>
      <Brand/>
      <nav aria-label="Glavna navigacija">
        <PageLink path={path} href="/" label="Početna"/>
        {groups.length > 0 && <DesktopCategories key={path} groups={groups} path={path}/>}
        {pages.map(([href, label]) => <PageLink key={href} path={path} href={href} label={label}/>)}
      </nav>
      <button className="icon header-search" aria-label="Pretraži" aria-haspopup="dialog"
        onClick={() => open('search')}><Icon name="search"/></button>
      <button className="icon" aria-label="Omiljeni" aria-describedby="saved-count" aria-haspopup="dialog"
        onClick={() => open('saved')}>
        <Icon name="heart"/>{saved > 0 && <b key={saved}>{saved}</b>}
        <span hidden id="saved-count">Broj proizvoda: {saved}</span>
      </button>
      <button className="icon header-cart" aria-label="Korpa" aria-describedby="cart-count" aria-haspopup="dialog"
        disabled={initializing} aria-busy={initializing}
        onClick={() => open('cart')}>
        <Icon name="cart"/><b key={count}>{count}</b>
        <span hidden id="cart-count">Broj proizvoda: {count}</span>
      </button>
    </header>
  </>
}

export function ProductSearch({ close, inline = false }: { close: () => void, inline?: boolean }) {
  return <Form className={inline ? 'menu-search' : undefined} action="/proizvodi" onSubmit={close} role="search">
    {inline && <Icon name="search"/>}
    <input type="search" name="q" placeholder="Naziv ili šifra" aria-label="Traži proizvod" maxLength={80} required/>
    {inline ? <button aria-label="Pretraži"><Icon name="arrow"/></button> : <button className="cta">Pretraži</button>}
  </Form>
}

export function MobileMenu({ groups, path, count, saved, open, close }: Props & { close: () => void }) {
  useEffect(() => {
    const breakpoint = window.matchMedia('(max-width: 960px)')
    breakpoint.addEventListener('change', close)
    return () => breakpoint.removeEventListener('change', close)
  }, [close])

  return <div className="mobile-menu">
    <div className="menu-head">
      <Brand/>
      <button className="round" aria-label="Zatvori" onClick={close}><Icon name="close"/></button>
    </div>
    <ProductSearch close={close} inline/>
    <div role="navigation" aria-label="Glavna navigacija" className="menu-pages">
      <PageLink path={path} href="/" label="Početna"/>
      {groups.length > 0 && <details open={path.startsWith('/kategorije/')}>
        <summary>Kategorije <Icon name="down"/></summary>
        <CategoryLinks path={path} groups={groups}/>
      </details>}
      {pages.map(([href, label]) => <PageLink key={href} path={path} href={href} label={label}/>)}
    </div>
    <div className="menu-tools">
      <button onClick={() => open('saved')}><Icon name="heart"/>Omiljeni <b>{saved}</b></button>
      <button onClick={() => open('cart')}><Icon name="cart"/>Korpa <b>{count}</b></button>
    </div>
    <div className="menu-support" role="navigation" aria-label="Za kupce">
      <strong>Za kupce</strong>
      {customerPages.map(([href, label]) => <Link key={href} href={href}
        aria-current={path === href ? 'page' : undefined}>{label}</Link>)}
    </div>
    <BladeDrawing className="menu-blade"/>
  </div>
}
