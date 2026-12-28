'use client'

import { useEffect, useRef, useState, type TouchEvent } from 'react'
import Link from 'next/link'
import type { Item, Photo } from '@/catalog'
import { Add, Heart } from './Store'
import { Picture, Icon, price, ProductPrice } from './common'

type View = { photo: NonNullable<Photo>, focus?: string, label: string }
const number = (n: number) => String(n).padStart(2, '0')

function galleryViews(item: Item) {
  const photos = [item.image, ...item.gallery].filter((p): p is NonNullable<Photo> => !!p)
  const views: View[] = photos.map((photo, i) => ({photo, label: 'Fotografija ' + (i + 1)}))
  const [photo] = photos
  // Detail views are crops of the original. Real gallery photos always take precedence.
  if (photos.length === 1 && (photo.width ?? 0) >= 1200) {
    const wide = (photo.width ?? 0) > (photo.height ?? 0) * 1.9
    const points = wide ? ['55% 50%', '90% 50%'] : ['12% 69%', '52% 50%', '92% 31%']
    points.forEach((focus, i) => views.push({photo, focus, label: 'Uvećani detalj ' + (i + 1)}))
  }
  return views
}

export function ProductGallery({item}: {item: Item}) {
  const views = galleryViews(item)
  const [index, setIndex] = useState(0)
  const [zoomed, zoom] = useState(false)
  const viewer = useRef<HTMLDialogElement>(null)
  const strip = useRef<HTMLDivElement>(null)
  const touch = useRef<{x:number,y:number} | null>(null)
  const active = views[index]
  const many = views.length > 1

  function select(n: number) {
    const i = (n + views.length) % views.length
    setIndex(i)
    zoom(false)
    const rail = strip.current
    const thumb = rail?.children[i] as HTMLElement | undefined
    if (rail && thumb) rail.scrollLeft = thumb.offsetLeft - (rail.clientWidth - thumb.offsetWidth) / 2
  }

  function start(e: TouchEvent) {
    const finger = e.touches[0]
    touch.current = e.touches.length === 1 ? {x: finger.clientX, y: finger.clientY} : null
  }
  function end(e: TouchEvent) {
    const origin = touch.current
    touch.current = null
    if (!origin || zoomed || !many) return
    const finger = e.changedTouches[0]
    const dx = finger.clientX - origin.x
    if (Math.abs(dx) > 46 && Math.abs(dx) > 1.5 * Math.abs(finger.clientY - origin.y)) {
      select(index + (dx < 0 ? 1 : -1))
    }
  }
  if (!active) return <div className="model-empty">Fotografija nije dostupna</div>
  const count = <div className="model-count" aria-live="polite">
    <span className="sr">{active.label}.</span>
    <strong>{number(index + 1)}</strong><i><b style={{width: (index + 1) / views.length * 100 + '%'}}/></i>{number(views.length)}
  </div>
  const controls = many && <div className="model-arrows">
    <button className="round" aria-label="Prethodni prikaz" onClick={() => select(index - 1)}><Icon name="back"/></button>
    <button className="round" aria-label="Sledeći prikaz" onClick={() => select(index + 1)}><Icon name="arrow"/></button>
  </div>
  const photo = <span className={'model-frame' + (active.focus ? ' detail' : '')} key={index}>
    <span style={{transformOrigin: active.focus}}><Picture photo={active.photo} priority/></span>
  </span>
  const compact = !many && (active.photo.width || 1) / (active.photo.height || 1) < 1.3
  return <section className="model-gallery" data-compact={compact} aria-label={'Galerija za ' + item.title}
    onKeyDown={e => {
      if (many && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
        e.preventDefault()
        select(index + (e.key === 'ArrowLeft' ? -1 : 1))
      }
    }}>
    <div className="model-stage" onTouchStart={start} onTouchEnd={end}>
      {compact && <div className="model-ambient" aria-hidden="true"><Picture photo={active.photo}/></div>}
      <button className="model-open" aria-label="Otvori fotografiju preko celog ekrana" onClick={() => viewer.current?.showModal()}>
        {photo}
        <span className="round"><Icon name="zoom"/></span>
      </button>
      {many && count}
    </div>
    {many && <div className="model-rail">
      <div ref={strip} className="model-strip">
        {views.map((view, i) => <button key={i} onClick={() => select(i)}
          aria-pressed={index === i} aria-label={view.label} title={view.label}>
          <span style={{transformOrigin: view.focus, transform: view.focus ? 'scale(2.1)' : undefined}}>
            <Picture photo={view.photo}/>
          </span>
          {view.focus && <Icon name="magnify"/>}
        </button>)}
      </div>
      {controls}
    </div>}
    <dialog className="model-viewer" aria-label={'Fotografije — ' + item.title} ref={viewer} onClose={() => zoom(false)}>
      <div className="model-view-head">
        <strong>{item.title}</strong>
        <button className="round" aria-label="Zatvori galeriju" onClick={() => viewer.current?.close()}><Icon name="close"/></button>
      </div>
      <button className={'model-full' + (zoomed ? ' enlarged' : '')} aria-pressed={zoomed}
        aria-label={zoomed ? 'Smanji fotografiju' : 'Uvećaj fotografiju'}
        onTouchStart={start} onTouchEnd={end}
        onClick={e => {
          const box = e.currentTarget.getBoundingClientRect()
          const x = e.detail ? (e.clientX - box.left) / box.width * 100 : 50
          const y = e.detail ? (e.clientY - box.top) / box.height * 100 : 50
          e.currentTarget.style.setProperty('--focus', x + '% ' + y + '%')
          zoom(!zoomed)
        }}
        onPointerMove={e => {
          if (!zoomed || e.pointerType === 'touch') return
          const rect = e.currentTarget.getBoundingClientRect()
          e.currentTarget.style.setProperty('--focus', (e.clientX - rect.left) / rect.width * 100 + '% ' + (e.clientY - rect.top) / rect.height * 100 + '%')
        }}>
        {photo}
      </button>
      <div className="model-view-base">
        {many ? count : <span/>}
        {controls}
        <button className="round" aria-label={zoomed ? 'Vrati prikaz' : 'Uvećaj sredinu'} onClick={() => {
          viewer.current?.querySelector<HTMLElement>('.model-full')?.style.removeProperty('--focus')
          zoom(!zoomed)
        }}><Icon name={zoomed ? 'minus' : 'magnify'}/></button>
      </div>
    </dialog>
  </section>
}

export function ProductOrder({item}: {item: Item}) {
  const [amount, setAmount] = useState(1)
  const [floating, show] = useState(false)
  const actions = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const target = actions.current
    if (!target || !item.available) return
    const observer = new IntersectionObserver(([entry]) => {
      show(!entry.isIntersecting && entry.boundingClientRect.bottom <= 0)
    })
    observer.observe(target)
    return () => observer.disconnect()
  }, [item.available])

  const total = price(item.price * amount)
  return <div className="model-order">
    <div className="model-price">
      <strong><ProductPrice item={item}/></strong>
      <span data-available={item.available}>{item.available ? 'Dostupno' : 'Trenutno nedostupno'}</span>
    </div>
    <div className="model-buy" ref={actions}>
      {item.available ? <>
        <div role="group" aria-label="Količina" className="model-quantity">
          <button disabled={amount <= 1} aria-label="Smanji količinu" onClick={() => setAmount(amount - 1)}><Icon name="minus"/></button>
          <output aria-label="Izabrana količina"><span key={amount}>{amount}</span></output>
          <button aria-label="Povećaj količinu" onClick={() => setAmount(amount + 1)}><Icon name="plus"/></button>
        </div>
        <Add item={item} quantity={amount}/>
      </> : <Link href="/proizvodi" className="outline">Pogledaj ponudu <Icon name="arrow"/></Link>}
      <Heart item={item}/>
    </div>
    <div aria-live="polite">
      {item.available && amount > 1 && <div className="model-total">
        <span>Ukupno za {amount} kom.</span><strong>{total}</strong>
      </div>}
    </div>
    {floating && <div className="model-floating">
      <div><span>{amount} × {item.title}</span><strong>{total}</strong></div>
      <Add item={item} quantity={amount}/>
    </div>}
  </div>
}
