import Link from 'next/link'
import type { Photo } from '@/catalog'

export type NavGroup = { title: string, slug: string, image: Photo }

export function Brand() {
  return <Link href="/" className="brand" aria-label="Oštrica Tradicije — početna">
    <b aria-hidden="true"/>Oštrica<br/>Tradicije
  </Link>
}

export const customerPages = [
  ['/cesta-pitanja', 'Česta pitanja'],
  ['/dostava-i-placanje', 'Dostava i plaćanje'],
  ['/reklamacije-i-povracaj', 'Reklamacije i povraćaj'],
  ['/uslovi-kupovine', 'Uslovi kupovine'],
  ['/politika-privatnosti', 'Politika privatnosti'],
] as const
