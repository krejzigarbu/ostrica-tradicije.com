import { useEffect, useRef, type ReactNode } from 'react'
import Image from 'next/image'
import type { Photo } from './data'

const paths = {
  home:'M2 11 12 3l10 8M5 9v12h5v-7h4v7h5V9',
  eye:'M2 12Q6 5 12 5T22 12Q18 19 12 19T2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
  hidden:'M3 3l18 18M9 5.5Q10 5 12 5 18 5 22 12l-3 4M6 7Q4 9 2 12 6 19 12 19q3 0 5-1.5M10 10a3 3 0 0 0 4 4',
  trash:'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7',
  question:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM9 9a3 3 0 1 1 5 2.2Q12 12.5 12 14m0 3h.01',
  truck:'M2 17V5h12v12H8m6-9h4l4 5v4h-2m-6 0h2M8 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0Zm12 0a2 2 0 1 1-4 0 2 2 0 1 1 4 0Z',
  mail:'M2 5h20v14H2z M2 5l10 8L22 5',
  bag:'M4 7h16l1 14H3L4 7Zm4 2V6a4 4 0 0 1 8 0v3',
  refresh:'M20 4v6h-6M4 20v-6h6M20 10A8 8 0 0 0 5 8M4 14a8 8 0 0 0 15 2',
  box:'M3 7l9-5 9 5v10l-9 5-9-5z M3 7l9 5 9-5 M12 12v10 M7.5 4.5l9 5',
  grid:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
  photo:'M3 3h18v18H3z M3 17l5-5 4 4 4-5 5 5 M13 8a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
  text:'M5 2h10l4 4v16H5z M14 2v5h5 M9 12h6 M9 16h5',
  user:'M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0 M4 21v-1a8 6 0 0 1 16 0v1',
  exit:'M10 4H4v16h6 M9 12h12m-5-5 5 5-5 5',
  external:'M6 18 18 6 M7 6h11v11',
  plus:'M5 12h14 M12 5v14',
  search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0 M15 15l6 6',
  sort:'M7 21V3L3 7 M7 3l4 4 M17 3v18l4-4 M17 21l-4-4',
  edit:'m4 15 12-12a2 2 0 0 1 3 0l2 2a2 2 0 0 1 0 3L9 20l-6 1z M13 6l5 5',
  copy:'M8 8h13v13H8z M16 5V3H3v13h2',
  close:'M5 5l14 14M19 5 5 19',
  upload:'M12 16V3M6 9l6-6 6 6M4 15v5h16v-5',
  check:'m4 12 5 5L20 6',
  menu:'M3 5h18M3 12h18M3 19h18',
  prev:'m15 6-6 6 6 6', next:'m9 6 6 6-6 6', down:'m6 9 6 6 6-6',
}
export function Glyph({ name }: { name: keyof typeof paths }) {
  return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={paths[name]} /></svg>
}
export function Picture({ photo }: { photo?: Photo }) {
  return photo?.url ? <Image unoptimized width={160} height={100} src={photo.url} alt={photo.alt || ''} /> : <Glyph name="photo" />
}
export function Modal({ title, close, children, small }: {
  title: string, close: () => void, children: ReactNode, small?: boolean
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const node = ref.current!
    node.showModal()
    return () => node.close()
  }, [])
  return <dialog aria-label={title} ref={ref} className={small ? 'ot-small' : ''}
    onCancel={event => { event.preventDefault(); close() }}>
    <header><h2>{title}</h2><button type="button" aria-label="Zatvori" onClick={close}><Glyph name="close"/></button></header>
    {children}
  </dialog>
}
export function Status({ live }: { live: boolean }) {
  return <span className={live ? 'ot-status live' : 'ot-status'}>{live ? 'Objavljeno' : 'Nacrt'}</span>
}
