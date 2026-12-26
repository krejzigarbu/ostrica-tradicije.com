import { useState } from 'react'
import type { Category, Product } from '@/payload-types'
import { idsOf, message, published, save } from './data'
import { Modal } from './Parts'

export function Bulk({ products, categories, update, close, done }: {
  products: Product[], categories: Category[], update: (item: Product) => void,
  close: () => void, done: (text: string) => void,
}) {
  const [target, setTarget] = useState(0)
  const [remove, setRemove] = useState(false)
  const [progress, setProgress] = useState('')
  const [error, setError] = useState('')
  const live = categories.filter(published)
  const changes = products.filter(p => idsOf(p).includes(target) === remove)
  const invalid = remove && changes.some(p => published(p) && !idsOf(p).some(id => id !== target && live.some(c => c.id === id)))
  async function apply() {
    if (!target || invalid || progress) return
    setError('')
    try {
      for (const [i, p] of changes.entries()) {
        setProgress((i + 1) + ' / ' + changes.length)
        const current = idsOf(p)
        const ids = remove ? current.filter(id => id !== target) : [...current, target]
        const updated = await save<Product>('products', p.id, { categories: ids, sku: p.sku, slug: p.slug }, !published(p))
        update(updated)
      }
      done('Kategorije su ažurirane. Broj izmena — ' + changes.length)
    } catch(e) { setError(message(e) + ' Preostale izmene možeš pokušati ponovo.') }
    finally { setProgress('') }
  }
  return <Modal title="Razvrstaj proizvode" small close={() => !progress && close()}>
    <div className="ot-scroll">
      <fieldset disabled={!!progress}>
        <div className="ot-chips">
          <button aria-pressed={!remove} onClick={() => setRemove(false)}>Dodaj u kategoriju</button>
          <button aria-pressed={remove} onClick={() => setRemove(true)}>Ukloni iz kategorije</button>
        </div>
        <select aria-label="Ciljna kategorija" value={target} onChange={e => setTarget(Number(e.target.value))}>
          <option value={0}>Izaberi kategoriju</option>
          {live.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}
        </select>
        <div>Označeno {products.length}. Ostale kategorije ostaju iste. Izmene objavljenih proizvoda odmah su vidljive na sajtu. Nacrti ostaju nacrti.</div>
      </fieldset>
    </div>
    {(error || invalid) && <div role="alert">{error || 'Objavljeni proizvod mora zadržati bar jednu objavljenu kategoriju.'}</div>}
    <footer><button disabled={!!progress} onClick={close}>Odustani</button>
      <button className="primary" disabled={!target || !changes.length || invalid || !!progress} onClick={apply}>{progress || 'Primeni izmene' + (target ? ' (' + changes.length + ')' : '')}</button></footer>
  </Modal>
}
