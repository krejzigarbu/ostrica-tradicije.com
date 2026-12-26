'use client'

import { useEffect, useState } from 'react'

export function Contents({ items }: { items: { id: string, label: string }[] }) {
  const [active, setActive] = useState(items[0].id)
  useEffect(() => {
    const sections = items.map(item => document.getElementById(item.id))
    const update = () => {
      const last = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2
      const current = sections.filter(node => node && node.getBoundingClientRect().top <= 100).pop()
      setActive(last ? items[items.length-1].id : current?.id || items[0].id)
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [items])

  return <aside className="policy-index" aria-label="Sadržaj stranice">
    <div className="kicker">Sadržaj</div>
    {items.map(({ id, label }, i) => <a key={id} href={'#'+id} aria-current={id === active ? 'location' : undefined}>
      <span aria-hidden="true">{String(i+1).padStart(2,'0')}</span>{label}
    </a>)}
    <small>Nacrt za pregled</small>
  </aside>
}
