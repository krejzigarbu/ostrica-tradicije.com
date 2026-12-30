import { useState, useRef } from 'react'
import type { Product } from '@/payload-types'
import { validateSalePrice } from '@/commerce/pricing'
import { Glyph, Modal } from './Parts'
import { Photos } from './Photos'
import { SeoFields } from './Visibility'
import { idOf, idsOf, message, published, save, toggle, type Entry, type Shelf } from './data'

export type Edit = { item?: Entry, copy?: boolean, selected?: number[], seo?:boolean }
type Props = Edit & { product: boolean, shelf: Shelf, close: () => void, done: (doc: Entry, next: boolean) => void }

export function Editor({ item, copy, selected, product, shelf, close, done, seo }: Props) {
  const original = copy ? undefined : item
  const source = product ? item as Product | undefined : undefined
  const collection = product ? 'products' : 'categories'
  const heading = copy ? 'Kopija proizvoda' : original ? (product ? 'Uredi proizvod' : 'Uredi kategoriju') : (product ? 'Novi proizvod' : 'Nova kategorija')
  const [title, setTitle] = useState((item?.title || '') + (copy ? ' – kopija' : ''))
  const [description,describe] = useState(item?.description || '')
  const [slug,changeSlug] = useState(original?.slug || '')
  const [questions,setQuestions] = useState((copy ? [] : source?.questions || []).map((q,i)=>({...q,key:i})))
  const nextKey = useRef(questions.length)
  const [sale, setSale] = useState(copy ? '' : String(source?.salePrice ?? ''))
  const [categoryIds, choose] = useState(selected || (source ? idsOf(source) : []))
  const [photos, setPhotos] = useState([...new Set([...(item?.image ? [idOf(item.image)] : []), ...(source?.gallery || []).map(idOf)])])
  const [creating, setCreating] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const dirty = useRef(false)
  const form = useRef<HTMLFormElement>(null)
  function dismiss() {
    if (!busy && (!dirty.current || window.confirm('Zatvori bez čuvanja izmena?'))) close()
  }
  function select(ids: number[]) { dirty.current = true; choose(ids) }
  async function submit(draft: boolean, next = false) {
    if (busy) return
    const fields = new FormData(form.current!)
    const read = (key: string) => String(fields.get(key) || '').trim()
    const price = Number(read('price'))
    const salePrice = sale === '' ? null : Number(sale)
    if (!title.trim()) return setError('Unesi naziv za ' + (product ? 'proizvod.' : 'kategoriju.'))
    if (product && [read('price'),sale].some(value => value && !/^\d+$/.test(value))) {
      return setError('Cene unesi samo ciframa, bez tačaka i zareza. Na primer, 8900.')
    }
    if ((read('price') || (!draft && product)) && !(Number.isSafeInteger(price) && price > 0)) return setError('Unesi cenu u celim dinarima veću od nule.')
    const validSale = validateSalePrice(salePrice, price)
    if (validSale !== true) return setError(validSale)
    if (!draft && product && !categoryIds.length) return setError('Izaberi bar jednu kategoriju.')
    if (!draft && product && !categoryIds.some(id => shelf.categories.some(c => c.id === id && published(c)))) return setError('Izaberi bar jednu objavljenu kategoriju.')
    if (!draft && !photos.length) return setError('Dodaj naslovnu fotografiju.')
    if (!draft && product && !read('description')) return setError('Dodaj opis proizvoda.')
    const answers = questions.map(({id,key})=>({id,question:read('question'+key),answer:read('answer'+key)}))
    if (!draft && answers.some(q=>!q.question || !q.answer)) return setError('Popuni oba polja u odeljku Pitanja i odgovori ili ukloni prazno pitanje.')
    if (read('featureRank') && (Number(read('featureRank')) < 1 || !Number.isSafeInteger(Number(read('featureRank'))))) return setError('Redosled na početnoj mora biti pozitivan ceo broj.')
    const data = {
      title: title.trim(), description: read('description'), image: photos[0] || null,
      slug: read('slug'), seoTitle: read('seoTitle'), seoDescription: read('seoDescription'),
      ...(product && { questions:answers, categories: categoryIds, price: price || null, salePrice, gallery: photos.slice(1),
        sku: read('sku'), available: fields.has('available'), featureRank: Number(read('featureRank')) || null }),
    }
    setBusy(true)
    setError('')
    try { done(await save<Entry>(collection, original?.id, data, draft), next) }
    catch (e) { setError(message(e)) }
    finally { setBusy(false) }
  }
  const visibility = <details open={seo || undefined}>
    <summary>SEO i vidljivost <Glyph name="down"/></summary>
    <SeoFields title={title} description={description} slug={slug} product={product}
      photos={photos.map(id=>shelf.photos.get(id))} initialTitle={original?.seoTitle} initialDescription={original?.seoDescription}/>
  </details>
  const faq = product && <details open={seo || undefined}>
    <summary>Pitanja i odgovori ({questions.length}) <Glyph name="down"/></summary>
    <p className="ot-hint">Dodaj samo proverene odgovore o ovom modelu. Kupac ih vidi iznad informacija o dostavi.</p>
    {questions.map((q,i)=><div className="ot-question" key={q.key}>
      <label>Pitanje {i+1}<input name={'question'+q.key} defaultValue={q.question} maxLength={200}/></label>
      <label>Odgovor {i+1}<textarea name={'answer'+q.key} defaultValue={q.answer} maxLength={1200}/></label>
      <button type="button" className="ot-remove" onClick={()=>{
        dirty.current=true
        setQuestions(questions.filter(x=>x.key!==q.key))
      }}>Ukloni pitanje</button>
    </div>)}
    <button type="button" className="ot-link" onClick={()=>{
      dirty.current=true
      setQuestions([...questions,{question:'',answer:'',key:nextKey.current++}])
    }}>+ Dodaj pitanje</button>
  </details>
  return <Modal title={heading} close={dismiss}>
    <form ref={form} noValidate onChange={() => { dirty.current = true }}
      onSubmit={e => { e.preventDefault(); void submit(true) }}>
      <div className="ot-scroll">
        <fieldset disabled={busy}>
          <label>Naziv {product ? 'proizvoda' : 'kategorije'}
            <input name="title" value={title} onChange={e => setTitle(e.target.value)} placeholder={product ? 'Npr. Crni Greben' : 'Npr. Lovački noževi'}/>
          </label>
          {seo && visibility}
          {seo && faq}
          {product && <section>
            <div className="ot-pair ot-prices">
              <label>Redovna cena u RSD<input name="price" type="number" inputMode="numeric" min="1" placeholder="0" defaultValue={source?.price ?? ''}/></label>
              <label>Akcijska cena u RSD<input name="salePrice" inputMode="numeric" placeholder="Bez akcije"
                value={sale} onChange={e => setSale(e.target.value.trim())} aria-describedby="ot-sale-help"/></label>
            </div>
            <div id="ot-sale-help">
              {sale ? <>Redovna cena će biti precrtana.
                <button className="ot-link" type="button" onClick={() => { dirty.current = true; setSale(''); setError('') }}>Ukloni akciju</button>
              </> : 'Za akciju unesi nižu cenu. Ostavi prazno za prodaju po redovnoj ceni.'}
            </div>
          </section>}
          {product && <section>
            <div className="ot-label">Kategorije<button className="ot-link" type="button" onClick={() => setCreating(true)}><Glyph name="plus"/>Nova kategorija</button></div>
            <div className="ot-chips">
              {shelf.categories.filter(c => published(c) || categoryIds.includes(c.id)).map(c =>
                <button type="button" key={c.id} aria-pressed={categoryIds.includes(c.id)} onClick={() => select(toggle(categoryIds, c.id))}>
                  {categoryIds.includes(c.id) && <Glyph name="check"/>}{c.title}{!published(c) && ' (nacrt)'}</button>)}
            </div>
          </section>}
          <Photos shelf={shelf} multiple={product} ids={photos} title={title} busy={busy} setBusy={setBusy} error={setError}
            change={ids => { dirty.current = true; setPhotos(ids) }}/>
          <label>{product ? 'Opis proizvoda' : 'Uvod (opciono)'}
            <textarea name="description" rows={3} value={description} onChange={e=>describe(e.target.value)} placeholder={product ? 'Materijal, dimenzije i namena…' : 'Kratak opis kategorije…'}/>
          </label>
          {product && <label className="ot-check"><input name="available" type="checkbox" defaultChecked={source?.available ?? true}/>Može se poručiti</label>}
          {!seo && visibility}
          {!seo && faq}
          <details>
            <summary>Dodatna podešavanja <Glyph name="down"/></summary>
            {product && <div className="ot-pair">
              <label>Šifra<input name="sku" placeholder="Automatski" defaultValue={copy ? '' : source?.sku || ''}/></label>
              <label>Redosled na početnoj<input name="featureRank" type="number" min={1} placeholder="Bez isticanja" defaultValue={copy ? '' : source?.featureRank ?? ''}/></label>
            </div>}
            <label>URL oznaka<input name="slug" value={slug} onChange={e=>changeSlug(e.target.value)} placeholder="Automatski iz naziva"/></label>
            {original?.slug && slug.trim() !== original.slug && <p className="ot-hint">Promena adrese zahteva preusmerenje sa stare adrese.</p>}
            {original && <a href={'/admin/collections/' + collection + '/' + original.id} target="_blank" rel="noopener">Istorija verzija i sve opcije ↗</a>}
          </details>
        </fieldset>
      </div>
      {error && <div role="alert">{error}</div>}
      <footer>
        <button type="submit" disabled={busy}>Sačuvaj nacrt</button>
        {product && !original && <button type="button" disabled={busy} onClick={() => submit(false, true)}>Objavi i dodaj sledeći</button>}
        <button className="primary" type="button" disabled={busy} onClick={() => submit(false)}><Glyph name="check"/>
          {busy ? 'Obrada…' : original && published(original) ? 'Objavi izmene' : product ? 'Objavi proizvod' : 'Objavi kategoriju'}</button>
      </footer>
    </form>
    {creating && <Editor product={false} shelf={shelf} close={() => setCreating(false)} done={doc => {
      shelf.addCategory(doc)
      if (published(doc)) select([...categoryIds, doc.id])
      else setError('Kategorija je sačuvana kao nacrt. Objavi je u Kategorijama pre dodele.')
      setCreating(false)
    }}/>}
  </Modal>
}
