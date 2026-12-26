import Link from 'next/link'
import type { Contact } from '@/payload-types'
import { freeAbove } from '@/commerce/model'
import { BladeDrawing, ChannelIcon, Icon, price } from './common'
import { Brand, customerPages, type NavGroup } from './Navigation'

export type FooterInfo = {
  contacts: Pick<Contact, 'email' | 'instagram' | 'facebook'>
  groups: NavGroup[]
  year: number
}

type Props = FooterInfo & {
  path: string
  count: number
  open: (view: 'cart' | 'saved' | 'directory') => void
}

export function Footer({ contacts, groups, year, path, count, open }: Props) {
  const { email, instagram, facebook } = contacts
  function page(href: string, label: string) {
    return <Link key={href} href={href} aria-current={path === href ? 'page' : undefined}>{label}</Link>
  }

  return <footer id="kontakt" className="store-footer">
    <div className="foot-signature">
      <Brand/>
      <div className="foot-sketch" aria-hidden="true">
        <BladeDrawing className="foot-blade"/>
        <div className="foot-ruler"/>
      </div>
      <a href="#vrh" className="foot-top" aria-label="Na vrh">
        <span>Na vrh</span><span className="round"><Icon name="top"/></span>
      </a>
    </div>
    <div className="foot-links" role="navigation" aria-label="Navigacija u podnožju">
      <div className="foot-contact">
        <h2>Kontakt</h2>
        <a className="footer-email" href={'mailto:' + email}>{email}</a>
        <div className="foot-networks">
          <a className="round" href={`https://www.instagram.com/${instagram}/`} aria-label={'Instagram @' + instagram}
            title={'Instagram @' + instagram} target="_blank" rel="noopener noreferrer"><ChannelIcon name="instagram"/></a>
          <a className="round" href={facebook} aria-label="Facebook" title="Facebook" target="_blank" rel="noopener noreferrer"><ChannelIcon name="facebook"/></a>
        </div>
        <Link href="/kontakt" className="link">Piši nam <Icon name="up"/></Link>
      </div>
      <div className="foot-column">
        <h2>Prodavnica</h2>
        {page('/proizvodi','Svi proizvodi')}
        {groups.map(group => page('/kategorije/' + group.slug, group.title))}
        <button onClick={() => open('directory')} aria-haspopup="dialog">Modeli i članci <Icon name="plus"/></button>
      </div>
      <div className="foot-column">
        <h2>Istraži</h2>
        {page('/','Početna')}
        {page('/o-nama','O nama')}
        {page('/blog','Blog')}
        <button aria-haspopup="dialog" onClick={() => open('saved')}>Omiljeni</button>
        <button aria-haspopup="dialog" onClick={() => open('cart')}>Korpa <b>{count}</b></button>
      </div>
      <div className="foot-column footer-policies">
        <h2>Za kupce</h2>
        {customerPages.map(([href, label]) => page(href, label))}
      </div>
    </div>
    <div className="foot-service">
      <Link className="footer-delivery" href="/dostava-i-placanje"><Icon name="truck"/>Besplatna dostava za porudžbine preko {price(freeAbove)}</Link>
      <span><Icon name="cash"/>Plaćanje pouzećem</span>
      <Link className="link" href="/porucivanje">Poručivanje <Icon name="arrow"/></Link>
    </div>
    <div className="foot-baseline">
      <span>© {year} Oštrica Tradicije</span>
      <span>Lokalni razvoj · Probne porudžbine bez stvarne isporuke</span>
    </div>
  </footer>
}
