'use client'

import { useRef, useState, type ReactNode } from 'react'
import Link from 'next/link'
import { Icon } from '@/components/common'
import type { Faq } from '@/payload-types'

const links = {
  catalog: ['/proizvodi', 'Svi proizvodi'],
  contact: ['/kontakt', 'Kontakt'],
  delivery: ['/dostava-i-placanje', 'Dostava i plaćanje'],
  returns: ['/reklamacije-i-povracaj', 'Reklamacije i povraćaj'],
  terms: ['/uslovi-kupovine', 'Uslovi kupovine'],
  privacy: ['/politika-privatnosti', 'Politika privatnosti'],
}

function normalize(text: string) {
  return text.toLowerCase().replaceAll('đ','dj').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim()
}

export function Questions({ intro, items, children }: Pick<Faq, 'intro' | 'items'> & { children: ReactNode }) {
  const [topic, setTopic] = useState('')
  const [query, setQuery] = useState('')
  const input = useRef<HTMLInputElement>(null)
  const words = normalize(query).split(/\s+/).filter(Boolean)
  const topics = [...new Set(items.map(item => item.topic))]
  const matches = items.filter(item => {
    const text = normalize([item.topic, item.question, item.answer].join(' '))
    return words.every(word => text.includes(word))
  })
  const results = topic ? matches.filter(item => item.topic === topic) : matches
  function clearSearch() {
    setQuery('')
    input.current?.focus()
  }

  return <>
    <div className="policy-cover">
      <div className="policy-heading">
        <div className="kicker"><b className="mark"/>Informacije za kupce</div>
        <h1><span><b>Česta</b></span> <span><b>pitanja</b></span></h1>
        <p>{intro}</p>
        <div className="faq-search" role="search">
          <Icon name="search"/>
          <input type="search" ref={input} value={query} onChange={e => setQuery(e.target.value)}
            aria-label="Pretraži pitanja i odgovore" placeholder="Pretraži pitanja i odgovore"/>
          {query && <button aria-label="Obriši pretragu" onClick={clearSearch}><Icon name="close"/></button>}
        </div>
      </div>
      {children}
    </div>
    <div className="policy-body">
      <aside className="faq-topics" aria-label="Filtriraj po temi">
        <div className="kicker">Teme</div>
        {['', ...topics].map(name => <button key={name} onClick={() => setTopic(name)}
          aria-pressed={topic === name}>
          {name || 'Sva pitanja'}
          <span>{name ? matches.filter(item => item.topic === name).length : matches.length}</span>
        </button>)}
      </aside>
      <div className="faq-results">
        <div className="sr-only" role="status">Broj pitanja za izabranu pretragu i temu je {results.length}.</div>
        {topics.map(name => {
          const group = results.filter(item => item.topic === name)
          if (!group.length) return null
          return <section key={name}>
            <h2>{name}</h2>
            {group.map(item => <details key={item.id} open={words.length > 0 || item === results[0]}>
              <summary>{item.question}<Icon name="plus"/></summary>
              <div className="faq-answer">
                <p>{item.answer}</p>
                {item.link && <Link className="link" href={links[item.link][0]}>
                  {links[item.link][1]}<Icon name="arrow"/>
                </Link>}
              </div>
            </details>)}
          </section>
        })}
        {!results.length && <div className="faq-empty">
          <h2>Nema rezultata</h2>
          <p>Probaj drugi izraz ili ukloni izabrane filtere.</p>
          <button className="link" onClick={() => { setTopic(''); clearSearch() }}>Prikaži sva pitanja <Icon name="arrow"/></button>
        </div>}
        <div className="policy-end">
          <p>Imaš još pitanja?</p>
          <Link className="cta" href="/kontakt">Piši nam <Icon name="arrow"/></Link>
        </div>
      </div>
    </div>
  </>
}
