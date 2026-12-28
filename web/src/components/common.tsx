import Image from 'next/image'
import type { Photo } from '@/catalog'
import type { Prices } from '@/commerce/pricing'
import './price.css'

const paths={
 clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0 M12 7v5l3 2',
 check:'M4 12l5 5L20 6',
 sliders:'M3 7h4m4 0h10M3 17h10m4 0h4M11 7a2 2 0 1 1-4 0 2 2 0 0 1 4 0M17 17a2 2 0 1 1-4 0 2 2 0 0 1 4 0',
 grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 rows:'M3 5h3m4 0h11M3 12h3m4 0h11M3 19h3m4 0h11',
 sort:'M8 20V4L4 8m4-4 4 4M16 4v16l-4-4m4 4 4-4',
 minus:'M5 12h14',chevron:'m9 6 6 6-6 6',
 cash:'M2 5h20v14H2z M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0 M5 12h.5m13 0h.5',
 magnify:'M21 21l-5-5M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0ZM7.5 10.5h6m-3-3v6',
 arrow:'M3 12h18m-7-7 7 7-7 7',back:'M21 12H3m7 7-7-7 7-7',up:'M5 19 19 5M6 5h13v13',top:'M12 21V3m-7 7 7-7 7 7',down:'m5 9 7 7 7-7',
 cart:'M4 7h16l1 14H3L4 7Zm4 2V6a4 4 0 0 1 8 0v3',search:'M21 21l-5.3-5.3M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0Z',
 heart:'M12 21 3.2 12C-2.3 5.8 6.2-.6 12 5.8 17.8-.6 26.3 5.8 20.8 12Z',
 truck:'M2 17V5h12v12H8m6-9h4l4 5v4h-2m-6 0h2M8 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0Zm12 0a2 2 0 1 1-4 0 2 2 0 1 1 4 0Z',
 plus:'M5 12h14M12 5v14',close:'M5 5l14 14M5 19 19 5',menu:'M2 7h20M2 16h16',zoom:'M3 10V3h7m4 0h7v7m0 4v7h-7m-4 0H3v-7',
}
export function Icon({name}:{name:keyof typeof paths}){
 return <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name]}/></svg>
}
export function Picture({photo,className='',priority=false}:{photo:Photo,className?:string,priority?:boolean}){
 return photo?<Image className={className} src={photo.src} alt={photo.alt} width={photo.width || 1200} height={photo.height || 800} unoptimized loading={priority?'eager':'lazy'} fetchPriority={priority?'high':'auto'}/>:null
}
export const price=(amount:number)=>amount.toLocaleString('sr-Latn-RS')+' RSD'

export function ProductPrice({item, quantity=1}: {item: Prices, quantity?: number}) {
  const current = price(item.price * quantity)
  if (!item.regularPrice) return current
  const regular = price(item.regularPrice * quantity)
  return <span className="sale-price">
    <ins aria-label={'Akcijska cena '+current}>{current}</ins>
    <del aria-label={'Redovna cena '+regular}>{regular}</del>
  </span>
}

export function BladeDrawing({ className }: { className: string }) {
  return <svg className={className} aria-hidden="true" viewBox="0 0 560 134" fill="none"
    stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round">
    <path pathLength="1" d="M12 57 Q72 33 156 35 L314 38 Q348 36 381 41 C447 49 481 23 535 39 Q548 43 545 58 L540 85 Q537 91 526 88 C455 69 420 99 355 83 Q327 75 313 99 L309 106 L296 105 L290 93 C189 93 78 111 12 57Z"/>
    <path pathLength="1" d="M15 57 C96 86 181 73 287 73 L296 105 M287 73 L302 38 M318 38 Q313 59 313 98 M327 68 Q332 46 348 46 C434 62 481 29 533 48 L528 79 C462 62 398 92 344 73 Q331 70 327 78Z"/>
    <g stroke="var(--hot)" strokeWidth="2">
      <circle cx="361" cy="61" r="5"/><circle cx="504" cy="57" r="5"/>
    </g>
  </svg>
}

export function ChannelIcon({ name }: { name: 'email' | 'instagram' | 'facebook' }) {
  return <svg className="contact-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.7" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
    {name === 'email' && <>
      <rect x="2" y="4.5" width="20" height="15" rx="2.5"/>
      <path d="m3 6 8 6.3q1 .8 2 0L21 6"/>
    </>}
    {name === 'instagram' && <>
      <rect x="2.5" y="2.5" width="19" height="19" rx="5.5"/>
      <circle cx="12" cy="12" r="4.5"/>
      <circle cx="17.5" cy="6.5" r="1.2" fill="currentColor" stroke="none"/>
    </>}
    {name === 'facebook' && <path fill="currentColor" stroke="none"
      d="M22.5 12a10.5 10.5 0 1 0-12.1 10.38V15H7.7v-3h2.7V9.7c0-2.67 1.59-4.14 4-4.14 1.2 0 2.44.22 2.44.22v2.65h-1.49c-1.29 0-1.71.8-1.71 1.63V12h2.91l-.47 3h-2.44v7.38A10.5 10.5 0 0 0 22.5 12Z"/>}
  </svg>
}
