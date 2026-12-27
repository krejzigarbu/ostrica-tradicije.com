import { useState } from 'react'
import type { Product } from '@/payload-types'
import { Glyph, Modal } from './Parts'
import { changeProducts } from './product-actions'
import type { Change } from './product-changes'

const labels = {
  enable: 'Omogući poručivanje', disable: 'Zaustavi poručivanje',
  hide: 'Sakrij sa sajta', show: 'Prikaži na sajtu', delete: 'Obriši trajno',
}
const messages = {
  enable:'Poručivanje je omogućeno.', disable:'Poručivanje je zaustavljeno.',
  show:'Proizvod je ponovo vidljiv.', hide:'Proizvod je sakriven.', delete:'Proizvod je obrisan.',
}
const explanation = {
  enable:'Kupci će moći da poruče vidljive proizvode. Skriveni ostaju skriveni.',
  disable:'Kupci će i dalje videti proizvode u ponudi, ali neće moći da ih poruče.',
  hide:'Proizvodi neće biti vidljivi na sajtu. Možeš ih ponovo prikazati u bilo kom trenutku.',
  show:'Objavljeni proizvodi će biti vidljivi na sajtu. Dostupnost ostaje ista.',
  delete:'Brisanje je trajno. Fotografije ostaju u biblioteci. Ova radnja se ne može poništiti u panelu.',
}

type Request = {action:Change,items:Product[],group:boolean}

export function useProductActions(
  commit:(docs:Product[],deleted:number[],completed:number[],action:Change)=>void, notify:(text:string)=>void,
) {
  const [pending,confirm] = useState<Request>()
  const [progress,setProgress] = useState('')
  const [error,setError] = useState('')
  const busy = Boolean(progress)
  function request(action:Change,items:Product[],group=false) {
    if (busy || pending) return
    setError('')
    notify('')
    const job = {action,items,group}
    if (group || action === 'delete') confirm(job)
    else void run(job)
  }
  async function run({action,items,group}:Request) {
    if (busy) return
    let completed = 0
    try {
      for (let i=0;i<items.length;i+=10) {
        const batch=items.slice(i,i+10).map(({id,updatedAt})=>({id,updatedAt}))
        setProgress(group ? 'Obrada '+(i+batch.length)+' / '+items.length : 'Čuvanje…')
        const result = await changeProducts(action,batch)
        if (!result.docs) {
          setError(result.error + (completed ? ' Već obrađeno: '+completed+'.' : ''))
          return
        }
        const ids=batch.map(t=>t.id)
        commit(result.docs,action==='delete'?ids:[],group?ids:[],action)
        completed+=ids.length
      }
      notify(group ? 'Obrađeno proizvoda: '+completed+'.' : messages[action])
    } catch {
      setError('Veza je prekinuta. Osveži stranicu pre ponovnog pokušaja.'+(completed?' Već obrađeno: '+completed+'.':''))
    } finally {
      confirm(undefined)
      setProgress('')
    }
  }
  const close = () => { if (!busy) confirm(undefined) }
  const feedback = <>
    {error && <div className="ot-command-error" role="alert">{error}
      <button onClick={()=>window.location.reload()}>Osveži stranicu</button>
      <button aria-label="Zatvori poruku" onClick={()=>setError('')}><Glyph name="close"/></button>
    </div>}
    {pending && <Modal small close={close} title={pending.action==='delete'?'Potvrdi brisanje':labels[pending.action]}>
      <div className="ot-scroll ot-confirm">
        <p>{explanation[pending.action]}</p>
        {pending.action!=='delete' && pending.items.some(p=>p._status==='draft') && <p>Nacrti se neće objaviti.</p>}
        <strong>Izabrano ({pending.items.length})</strong>
        <ul>{pending.items.map(p=><li key={p.id}>{p.title}<small>{p.sku}</small></li>)}</ul>
      </div>
      <footer>
        <button disabled={busy} onClick={close}>Odustani</button>
        <button className={'primary'+(pending.action==='delete'?' ot-danger':'')} disabled={busy} onClick={()=>void run(pending)}>
          {progress || (pending.action==='delete' ? 'Obriši trajno ('+pending.items.length+')' : 'Potvrdi')}
        </button>
      </footer>
    </Modal>}
  </>
  return {request,busy,feedback}
}

export function QuickControls({item,busy,request,hasPublicVersion}:{
  item:Product,busy:boolean,request:(action:Change,items:Product[])=>void,hasPublicVersion:boolean
}) {
  const available=item.available!==false
  const hidden=!!item.hiddenFromStore
  const visibility=hidden?'show':'hide'
  const visibilityLabel=labels[visibility]+' — '+item.title
  return <>
    <button className="ot-stock" role="switch" aria-checked={available} disabled={busy}
      aria-label={'Može se poručiti — '+item.title} title={available ? labels.disable : labels.enable}
      onClick={()=>request(available?'disable':'enable',[item])}>
      <span/>{available?'Dostupno':'Nedostupno'}
    </button>
    {hasPublicVersion ? <button className="ot-visibility" data-hidden={hidden} disabled={busy}
      title={visibilityLabel} aria-label={visibilityLabel} onClick={()=>request(visibility,[item])}>
      <Glyph name={hidden?'hidden':'eye'}/>{hidden?'Sakriven':'Vidljiv'}
    </button> : <span className="ot-status">Nacrt</span>}
  </>
}
