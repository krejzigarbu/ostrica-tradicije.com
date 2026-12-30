import { useState } from 'react'
import type { Product } from '@/payload-types'
import { catalogDescription, domain, slugify, snippet } from '@/seo'
import { idOf, idsOf, normalize, published, type Photo, type Shelf } from './data'
import { Glyph, Picture } from './Parts'

function photoIssue(photo:Photo | undefined, title:string) {
  const alt = photo?.alt?.trim()
  if (!photo?.url) return 'Nedostaje fotografija'
  if (!alt) return 'Nedostaje opis'
  if (normalize(alt) === normalize(title) || /^(img|dsc|slika|foto|image)[\s_-]*\d|[.](jpe?g|png|webp|avif)$/i.test(alt))
    return 'Opiši šta se vidi na fotografiji'
}

function suggestions(title:string, description:string) {
  return [
    title.length > 65 && 'Razmotri kraći naslov',
    !description ? 'Dodaj opis' : description.length < 60 ? 'Dopuni kratak opis' :
      description.length > 165 && 'Skrati meta opis',
  ].filter(Boolean)
}

type Props = {
  products:Product[]
  live:Map<number, Pick<Product,'hiddenFromStore'>>
  indexing:boolean
  shelf:Shelf
  edit:(item:Product)=>void
}

function duplicates(values:string[]) {
  const seen = new Set<string>(), repeated = new Set<string>()
  for (const text of values) {
    const value = normalize(text)
    if (value && seen.has(value)) repeated.add(value)
    seen.add(value)
  }
  return repeated
}

export function Visibility({products,live,indexing,shelf,edit}:Props) {
  const [query,search] = useState('')
  const [tab,filter] = useState(0)
  const [limit,show] = useState(20)
  const rows = products.map(p=>({p,...snippet(p)}))
  const titles = duplicates(rows.map(r=>r.title))
  const descriptions = duplicates(rows.map(r=>r.description))
  const groups = new Set(shelf.categories.filter(published).map(c=>c.id))
  const checks = rows.map(({p,title,description})=>{
    const photos = [p.image,...(p.gallery || [])].map(ref=>shelf.photos.get(idOf(ref)))
    const count = photos.filter(photo=>photoIssue(photo,p.title)).length
    const issues = [
      !p.title?.trim() && 'Dodaj naziv',
      !p.slug && 'Proveri URL oznaku',
      !p.price && 'Dodaj cenu',
      !idsOf(p).some(id=>groups.has(id)) && 'Izaberi objavljenu kategoriju',
      !p.description?.trim() && description && 'Dodaj opis proizvoda',
      titles.has(normalize(title)) && 'Isti naslov kao drugi proizvod',
      descriptions.has(normalize(description)) && 'Ponovljen meta opis',
      ...suggestions(title,description),
      count > 0 && 'Proveri fotografije ('+count+')',
      p.questions?.some(q=>!q.question?.trim() || !q.answer?.trim()) && 'Dovrši pitanje i odgovor',
    ].filter(Boolean)
    const status = !live.has(p.id) ? 'Nacrt' : live.get(p.id)?.hiddenFromStore ? 'Sakriven' :
      published(p) ? 'Objavljen' : 'Izmene u nacrtu'
    return {p,status,issues,photo:photos[0],matches:[true,!!issues.length,!!count,!p.questions?.length]}
  })
  const results = checks.filter(r=>r.matches[tab] && normalize([r.p.title,r.p.sku].join(' ')).includes(normalize(query)))
  return <section className="ot-seo">
    <div className="ot-title"><h1>SEO i vidljivost</h1>
      <span className={'ot-status'+(indexing?' live':'')}>{indexing?'Indeksiranje dozvoljeno':'Indeksiranje isključeno'}</span>
    </div>
    <p>Provera poslednjih izmena proizvoda, uključujući nacrte. Predlozi su okvirni. Pitanja su opciona.</p>
    <div className="ot-metrics">
      {['Svi proizvodi','Za proveru','Fotografije za proveru','Bez pitanja'].map((name,i)=>
        <button key={name} aria-pressed={i===tab} onClick={()=>{filter(i);show(20)}}>
          {name}<strong>{checks.filter(r=>r.matches[i]).length}</strong>
        </button>)}
    </div>
    <div className="ot-seo-tools">
      <div className="ot-search"><Glyph name="search"/><input type="search" placeholder="Pretraži po nazivu ili šifri"
        aria-label="Pretraži proizvode" value={query} onChange={e=>{search(e.target.value);show(20)}}/></div>
      <a href="/sitemap.xml" target="_blank" rel="noopener">Mapa sajta <Glyph name="external"/></a>
      <a href="/robots.txt" target="_blank" rel="noopener">robots.txt <Glyph name="external"/></a>
    </div>
    <div className="ot-table">
      {results.slice(0,limit).map(({p,status,issues,photo})=><div key={p.id} className="ot-audit">
        <button className="ot-name" onClick={()=>edit(p)}>
          <span><Picture photo={photo}/></span>
          <strong>{p.title || 'Bez naziva'}<small>{p.sku || 'Bez šifre'} · {status}</small></strong>
        </button>
        {issues.length ? <div className="ot-tags">{issues.map(t=><span key={String(t)}>{t}</span>)}</div> :
          <span className="ot-status live">Bez upozorenja</span>}
        <button aria-label={'Uredi SEO za '+p.title} onClick={()=>edit(p)}><Glyph name="edit"/>Uredi</button>
      </div>)}
      {!results.length && <div className="ot-empty">Nema proizvoda za izabranu pretragu.</div>}
      {results.length>limit && <footer><button onClick={()=>show(limit+20)}>Prikaži još ({results.length-limit})</button></footer>}
    </div>
  </section>
}

export function SeoFields({title,description,slug,product,photos,initialTitle,initialDescription}:{
  title:string,description:string,slug:string,product:boolean,photos:(Photo|undefined)[],
  initialTitle?:string|null,initialDescription?:string|null,
}) {
  const [seoTitle,setTitle]=useState(initialTitle || '')
  const [seoDescription,setDescription]=useState(initialDescription || '')
  const auto = snippet({title,description})
  const current = snippet({title,description,seoTitle,seoDescription})
  const notes = suggestions(current.title,current.description)
  return <div className="ot-seo-fields">
    <p>Ostavi polja prazna za automatski naslov i opis. Google može prikazati drugačiji tekst.</p>
    <div className="ot-snippet">
      <small>{domain} › {product?'noz':'kategorije'} › {slugify(slug.trim() || title)}</small>
      <strong>{current.title}</strong>
      <span>{current.description || (product?'Dodaj opis proizvoda.':catalogDescription)}</span>
    </div>
    <label>SEO naslov · {current.title.length} znakova
      <input name="seoTitle" value={seoTitle} onChange={e=>setTitle(e.target.value)} placeholder={auto.title}/>
    </label>
    <label>Meta opis · {current.description.length} znakova
      <textarea name="seoDescription" value={seoDescription} onChange={e=>setDescription(e.target.value)} placeholder={auto.description || 'Kratak opis'}/>
    </label>
    {!!notes.length && <div className="ot-tags">{notes.map(t=><span key={String(t)}>{t}</span>)}</div>}
    <b>Opisi fotografija</b>
    {!photos.length && <p>Dodaj naslovnu fotografiju.</p>}
    {photos.map((photo,i)=><div key={i} className="ot-alt">
      <span><Picture photo={photo}/></span>
      <div>{photo?.alt}<small>{photoIssue(photo,title)}</small></div>
      {photo && <a className="ot-link" href={'/admin/collections/media/'+photo.id} target="_blank" rel="noopener">Uredi ↗</a>}
    </div>)}
    {!!photos.length && <p>Opis važi svuda gde se koristi ista fotografija. Posle izmene sačuvaj rad i osveži stranicu.</p>}
  </div>
}
