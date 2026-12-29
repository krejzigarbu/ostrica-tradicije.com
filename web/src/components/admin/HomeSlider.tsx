'use client'

import { useState } from 'react'
import { Shell } from './Catalog'
import { Glyph, Modal, Picture } from './Parts'
import { normalize } from './data'
import { publishSlider } from './product-actions'
import type { Choice } from './slider'
import './slider.css'

const positions = ['Prvi nož','Drugi nož','Treći nož']

function PhotoFormat({photo}:{photo:Choice['photo']}) {
  if (!photo?.width || !photo.height) return null
  // Zaokruživanje na ceo piksel, npr. 1024 × 683, ne menja format fotografije.
  const mismatch = Math.abs(photo.width / photo.height - 1.5) > 0.01
  return <small className={mismatch ? 'ot-format-warning' : undefined}>
    {photo.width} × {photo.height} px{mismatch && ' · Za slajder izaberi format 3:2'}
  </small>
}

function Picker({choices, selected, index, choose, close}:{
  choices:Choice[], selected:number[], index:number, choose:(id:number)=>void, close:()=>void
}) {
  const [query,search] = useState('')
  const results = choices.filter(p=>normalize(p.title+' '+p.sku).includes(normalize(query)))
    .sort((a,b)=>a.title.localeCompare(b.title,'sr-Latn'))
  return <Modal title={positions[index]} close={close}>
    <div className="ot-picker-search">
      <div className="ot-search"><Glyph name="search"/>
        <input type="search" placeholder="Pretraži po nazivu ili šifri" aria-label="Pretraži noževe"
          value={query} onChange={event=>search(event.target.value)}/>
      </div>
    </div>
    <div className="ot-scroll ot-picker">
      {results.map(p=>{
        const place = selected.indexOf(p.id)
        return <button key={p.id} disabled={place>=0} onClick={()=>choose(p.id)}>
          <span><Picture photo={p.photo}/></span>
          <strong>{p.title}<small>{p.sku}{p.available===false && ' · Nedostupno'}</small><PhotoFormat photo={p.photo}/></strong>
          {place>=0 ? <b>{place+1}. mesto</b> : <Glyph name="plus"/>}
        </button>
      })}
      {!results.length && <p>{choices.length ? 'Nema noževa za ovu pretragu.' : 'Prvo objavi proizvod i učini ga vidljivim na sajtu.'}</p>}
    </div>
  </Modal>
}

export function HomeSlider({choices,received}:{choices:Choice[],received:number}) {
  const [saved,setSaved] = useState(()=>choices.filter(p=>Number(p.featureRank)>0).map(p=>p.id))
  const [selected,setSelected] = useState(()=>saved.slice(0,3))
  const [picker,open] = useState<number>()
  const [drag,setDrag] = useState<number>()
  const [busy,setBusy] = useState(false)
  const [error,setError] = useState('')
  const [success,setSuccess] = useState(false)
  const dirty = saved.join(',')!==selected.join(',')
  function change(next:number[]) {
    setSelected(next)
    setError('')
    setSuccess(false)
  }
  function move(from:number,to:number) {
    if (busy || from===to || to<0 || to>=selected.length) return
    const next = [...selected]
    next.splice(to,0,...next.splice(from,1))
    change(next)
  }
  async function publish() {
    if (!dirty || busy) return
    setBusy(true)
    setError('')
    try {
      const result = await publishSlider(saved,selected)
      if (result.error) return setError(result.error)
      setSaved(selected)
      setSuccess(true)
    } catch {
      setError('Proveri vezu i osveži stranicu da vidiš da li je izbor sačuvan.')
    } finally {
      setBusy(false)
    }
  }
  return <Shell homeView received={received}>
    <div className="ot-title"><h1>Naslovna strana</h1></div>
    <section className="ot-slider">
      <h2>Izdvojeni noževi</h2>
      <p>Prvi nož se prikazuje pri otvaranju stranice. Prevuci kartice ili koristi strelice za promenu redosleda.</p>
      <p>Slajder koristi glavnu fotografiju proizvoda. Postavi vodoravnu sliku u formatu 3:2 (npr. 1800 × 1200 px).
        Nož neka bude u sredini, sa slobodnim prostorom gore levo za naziv i pri dnu za cenu i dugme.
        Na telefonu se bočne ivice slike isecaju.</p>
      <div className="ot-slots">
        {positions.map((label,i)=>{
          const item = choices.find(p=>p.id===selected[i])
          return <article key={item?.id ?? label} draggable={!!item && !busy}
            data-moving={drag===i}
            onDragStart={event=>{event.dataTransfer.setData('text/plain',String(i));setDrag(i)}}
            onDragOver={event=>{if (drag!==undefined && item) event.preventDefault()}}
            onDragEnd={()=>setDrag(undefined)}
            onDrop={event=>{event.preventDefault();if (drag!==undefined) move(drag,i);setDrag(undefined)}}>
            <div className="ot-slot-name"><b>0{i+1}</b>{label}</div>
            {item ? <>
              <button className="ot-preview" disabled={busy} onClick={()=>open(i)} aria-label={'Zameni '+item.title}>
                <span><Picture photo={item.photo}/></span>
                <strong>{item.title}<small>{item.sku}{item.available===false && ' · Nedostupno'}</small><PhotoFormat photo={item.photo}/></strong>
              </button>
              <div className="ot-slot-tools">
                <button onClick={()=>open(i)} disabled={busy}>Zameni</button>
                <button aria-label={'Pomeri ranije — '+item.title} title="Pomeri ranije" disabled={busy || !i} onClick={()=>move(i,i-1)}><Glyph name="prev"/></button>
                <button aria-label={'Pomeri kasnije — '+item.title} title="Pomeri kasnije" disabled={busy || i===selected.length-1} onClick={()=>move(i,i+1)}><Glyph name="next"/></button>
                <button aria-label={'Ukloni iz slajdera — '+item.title} title="Ukloni iz slajdera" disabled={busy}
                  onClick={()=>change(selected.filter(id=>id!==item.id))}><Glyph name="close"/></button>
              </div>
            </> : <button className="ot-choose" disabled={busy || i>selected.length} onClick={()=>open(i)}>
              <Glyph name="plus"/>Izaberi nož
            </button>}
          </article>
        })}
      </div>
      {saved.length>3 && <p>Više od tri proizvoda ima redosled. Posle objave ostaće istaknuti samo izabrani noževi.</p>}
      {!selected.length && <p>Bez izabranih noževa naslovna strana se prikazuje bez slajdera.</p>}
      {error && <p role="alert">{error}</p>}
      <div className="ot-publish">
        <span role="status">{success ? 'Izbor je objavljen.' : dirty ? 'Izmene još nisu objavljene.' : ''}</span>
        {dirty && <button disabled={busy} onClick={()=>change(saved.slice(0,3))}>Poništi</button>}
        <button className="primary" disabled={busy || !dirty} onClick={publish}>
          <Glyph name="check"/>{busy ? 'Objavljivanje…' : 'Objavi izmene'}
        </button>
      </div>
    </section>
    {picker!==undefined && <Picker index={picker} choices={choices} selected={selected} close={()=>open(undefined)}
      choose={id=>{
        const next=[...selected]
        next[picker]=id
        change(next)
        open(undefined)
      }}/>}
  </Shell>
}
