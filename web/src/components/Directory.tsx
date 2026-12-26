import { useEffect, useState } from 'react'
import Link from 'next/link'
import type { directory } from '@/catalog'
import { Icon } from './common'

type Index = Awaited<ReturnType<typeof directory>>
const normalize = (value: string) => value.toLowerCase().replaceAll('đ','dj')
  .normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim()

export function Directory() {
  const [data, setData] = useState<Index | null>(null)
  const [query, setQuery] = useState('')
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    if (failed) return
    const controller = new AbortController()
    fetch('/api/indeks', { signal: controller.signal })
      .then(response => {
        if (!response.ok) throw Error()
        return response.json()
      })
      .then(setData)
      .catch(() => { if (!controller.signal.aborted) setFailed(true) })
    return () => controller.abort()
  }, [failed])

  if (failed) return <>
    <p role="alert">Spisak trenutno nije dostupan.</p>
    <button className="outline" onClick={() => setFailed(false)}>Pokušaj ponovo</button>
  </>
  if (!data) return <p role="status">Učitavamo spisak…</p>

  const term = normalize(query)
  const groups = [
    { title: 'Proizvodi', links: data.models },
    { title: 'Blog', links: data.posts },
  ].map(group => ({ ...group, links: group.links.filter(link => normalize(link.title).includes(term)) }))
  return <div className="foot-directory">
    <input type="search" placeholder="Naziv modela ili članka" aria-label="Pretraži modele i članke"
      value={query} onChange={e => setQuery(e.target.value)}/>
    {groups.every(group => !group.links.length) && <p role="status">Nema rezultata za ovaj izbor.</p>}
    {groups.map(({ title, links }) => links.length > 0 && <div key={title} className="menu">
      <h3>{title}</h3>
      {links.map(link => <Link key={link.href} href={link.href} prefetch={false}>{link.title}<Icon name="up"/></Link>)}
    </div>)}
  </div>
}
