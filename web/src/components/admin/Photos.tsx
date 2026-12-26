import { useRef, useState } from 'react'
import { Glyph, Modal, Picture } from './Parts'
import { message, normalize, save, type Shelf, type Photo } from './data'

export function Photos({ shelf, ids, change, multiple, title, busy, setBusy, error }: {
  shelf: Shelf, ids: number[], change: (ids: number[]) => void, multiple: boolean, title: string,
  busy: boolean, setBusy: (busy: boolean) => void, error: (msg: string) => void,
}) {
  const input = useRef<HTMLInputElement>(null)
  const [library, showLibrary] = useState(false)
  const [query, search] = useState('')
  const [dragging, drag] = useState(false)
  function add(id: number) {
    change(multiple ? [...new Set([...ids, id])] : [id])
    if (!multiple) showLibrary(false)
  }
  async function upload(files: FileList) {
    if (busy || !files.length) return
    setBusy(true)
    error('')
    const next = multiple ? [...ids] : []
    try {
      for (const file of Array.from(files)) {
        const body = new FormData()
        body.set('file', file)
        body.set('_payload', JSON.stringify({ alt: title.trim() || file.name.replace(/\.[^.]+$/, '') }))
        const photo = await save<Photo>('media', undefined, body)
        shelf.addPhoto(photo)
        next.push(photo.id)
        change([...next])
        if (!multiple) break
      }
    } catch (e) { error(message(e)) }
    finally { setBusy(false) }
  }
  return <section>
    <div className="ot-label">{multiple ? 'Fotografije' : 'Naslovna fotografija'}
      {multiple && <small>Prva je naslovna</small>}</div>
    <div className={'ot-drop' + (dragging ? ' over' : '')}
      onDragOver={e => { e.preventDefault(); drag(true) }} onDragLeave={() => drag(false)}
      onDrop={e => { e.preventDefault(); drag(false); void upload(e.dataTransfer.files) }}>
      {ids.map((id,i) => <div className="ot-thumb" key={id}>
        <button type="button" disabled={busy || !i} title={i ? 'Postavi kao naslovnu' : 'Naslovna'}
          onClick={() => change([id, ...ids.filter(n => n !== id)])}><Picture photo={shelf.photos.get(id)} /></button>
        <button type="button" disabled={busy} aria-label="Ukloni fotografiju" onClick={() => change(ids.filter(n => n !== id))}><Glyph name="close"/></button>
      </div>)}
      <input hidden ref={input} type="file" multiple={multiple} accept="image/png,image/jpeg,image/webp,image/avif"
        onChange={e => { if (e.target.files) void upload(e.target.files); e.target.value = '' }}/>
      <button type="button" disabled={busy} onClick={() => input.current?.click()}><Glyph name="upload"/>Otpremi</button>
      <button type="button" disabled={busy} onClick={() => showLibrary(true)}><Glyph name="photo"/>Iz biblioteke</button>
      {!ids.length && <small>ili prevuci {multiple ? 'fotografije' : 'fotografiju'} ovde</small>}
    </div>
    {library && <Modal title="Biblioteka fotografija" small close={() => showLibrary(false)}>
      <div className="ot-scroll">
        <input type="search" placeholder="Pretraži fotografije" value={query} onChange={e => search(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter') e.preventDefault() }}/>
        {!shelf.photos.size && <p>Još nema fotografija. Otpremi prvu sa uređaja.</p>}
        <div className="ot-library">
          {Array.from(shelf.photos.values()).filter(p => normalize(p.alt || '').includes(normalize(query))).map(p =>
            <button type="button" key={p.id} title={p.alt} aria-pressed={ids.includes(p.id)}
              onClick={() => multiple && ids.includes(p.id) ? change(ids.filter(n => n !== p.id)) : add(p.id)}>
              <Picture photo={p}/>{ids.includes(p.id) && <Glyph name="check"/>}
            </button>)}
        </div>
      </div>
      <footer><button type="button" className="primary" onClick={() => showLibrary(false)}>Gotovo</button></footer>
    </Modal>}
  </section>
}
