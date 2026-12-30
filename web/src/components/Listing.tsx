import Link from 'next/link'
import { notFound } from 'next/navigation'
import { categories, featured, listing } from '@/catalog'
import { catalogURL, parseOptions, type Query } from '@/catalog-options'
import { Cards } from './Store'
import { Icon, Picture } from './common'
import { CatalogControls } from './CatalogControls'
import { catalogDescription, snippet } from '@/seo'
import { origin, indexingEnabled } from '@/site'
import { Breadcrumbs } from './StructuredData'
import './catalog.css'

async function selection(searchParams: Query, slug: string) {
  const options = parseOptions(await searchParams)
  const groups = await categories()
  const group = groups.find(c => c.slug === slug)
  if ((slug && !group) || !options.page || options.page > 100000) notFound()
  return {options, group, groups}
}

export async function listingMetadata(searchParams: Query, slug = '') {
  const {options,group} = await selection(searchParams, slug)
  const url = new URL(catalogURL(slug, options, {page:options.page, list:false}),origin)
  const filtered = options.q || options.min || options.max !== undefined || options.available || options.order !== 'izdvojeno'
  const text = snippet(group || {title:'Svi proizvodi'})
  const title = text.title + (options.page > 1 ? ' · Strana ' + options.page : '')
  const description = text.description || catalogDescription
  return {title:{absolute:title}, description, alternates:{canonical:url},
    ...(filtered && {robots:{index:false,follow:await indexingEnabled()}}),
    openGraph:{title,description,url,images:group?.image?[{url:group.image.src,alt:group.image.alt}]:[]}}
}

export async function Listing({slug = '', searchParams}: {slug?:string, searchParams:Query}) {
  const {options,group,groups} = await selection(searchParams,slug)
  const [results, hero] = await Promise.all([
    listing(options,group?.id), group ? group.image : featured().then(items => items[0]?.image || groups[0]?.image),
  ])
  const {items,total,pages,counts,all,ceiling} = results
  const {page} = options
  if (page > Math.max(1,pages)) notFound()
  const links = [{slug:'',title:'Svi proizvodi',count:all}, ...groups.map(c => ({
    slug:c.slug,title:c.title,count:counts.get(c.id) || 0,
  }))]
  const title = group?.title || 'Svi proizvodi'
  const words = title.split(' ')
  const last = words.pop()
  const url = (n: number) => catalogURL(slug,options,{page:n}) + '#rezultati'
  return <div className="catalog">
    <Breadcrumbs items={group ? [['Proizvodi','/proizvodi'],[title,'/kategorije/'+slug]] : [[title,'/proizvodi']]}/>
    <div className="catalog-hero" key={slug}>
      <div className="catalog-photo"><Picture photo={hero || null} priority/></div>
      <nav className="catalog-trail" aria-label="Putanja">
        <Link href="/">Početna</Link><Icon name="chevron"/>
        {group && <><Link href="/proizvodi">Proizvodi</Link><Icon name="chevron"/></>}
        <span aria-current="page">{title}</span>
      </nav>
      <h1 className={title.length > 23 ? 'long' : ''}>
        {words.length ? <>{words.join(' ')} <em>{last}</em></> : last}
      </h1>
      {group?.description && <p>{group.description}</p>}
    </div>
    <CatalogControls options={options} groups={links} slug={slug} total={total} ceiling={ceiling}>
      {total > 0 ? <Cards items={items} catalog/> : <section className="catalog-empty">
        <Icon name="search"/>
        <h2>Nema proizvoda za ovaj izbor</h2>
        <p>Probaj drugi naziv ili proširi raspon cena.</p>
        <Link className="cta" href="/proizvodi">Svi proizvodi <Icon name="arrow"/></Link>
      </section>}
      {pages > 1 && <nav className="catalog-pages" aria-label="Stranice kataloga">
        {page > 1 && <Link className="round" href={url(page-1)} aria-label="Prethodna strana"><Icon name="back"/></Link>}
        {Array.from({length:pages},(_,i) => i+1).map(n => {
          if (n !== 1 && n !== pages && Math.abs(page-n) > 1) {
            return Math.abs(page-n) === 2 ? <span key={n}>…</span> : null
          }
          return <Link key={n} aria-current={n===page ? 'page' : undefined} href={url(n)}>{n}</Link>
        })}
        {page < pages && <Link className="round" href={url(page+1)} aria-label="Sledeća strana"><Icon name="arrow"/></Link>}
      </nav>}
    </CatalogControls>
  </div>
}
