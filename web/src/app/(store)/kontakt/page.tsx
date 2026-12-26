import Image from 'next/image'
import Link from 'next/link'
import { contact } from '@/catalog'
import { ChannelIcon, Icon } from '@/components/common'
import { CopyEmail } from './CopyEmail'
import './contact.css'

const origin = new URL(process.env.SITE_URL || 'http://127.0.0.1:3100')
const url = new URL('/kontakt', origin)

async function details() {
  const { photo, ...data } = await contact()
  const image = photo && typeof photo === 'object' && photo.url
    ? { url: photo.url, alt: photo.alt }
    : { url: '/kontakt/secivo.jpeg', alt: 'Šara na sečivu noža sa tamnom drškom' }
  return { ...data, image }
}

export async function generateMetadata() {
  const { intro, image } = await details()
  const title = 'Kontakt'
  return {
    title, description: intro, metadataBase: origin, alternates: { canonical: url },
    openGraph: { title, description: intro, url, images: [image] },
  }
}

export default async function ContactPage() {
  const { intro, email, instagram, facebook, image } = await details()
  return <section className="contact" aria-labelledby="contact-title">
    <div className="contact-art">
      <Image src={image.url} alt={image.alt} fill sizes="(max-width: 720px) 100vw, 65vw"
        loading="eager" fetchPriority="high"/>
    </div>
    <div className="contact-content">
      <div className="kicker"><b className="mark"/>Kontakt</div>
      <h1 id="contact-title"><span><b>Piši</b></span> <span><b>nam</b></span></h1>
      <p>{intro}</p>
      <address className="contact-links">
        <div className="contact-row">
          <a href={'mailto:' + email}>
            <ChannelIcon name="email"/>
            <span><small>Imejl</small>{email}</span>
          </a>
          <CopyEmail email={email}/>
        </div>
        <div className="contact-row">
          <a href={`https://www.instagram.com/${instagram}/`} target="_blank" rel="noopener noreferrer">
            <ChannelIcon name="instagram"/>
            <span><small>Instagram</small>@{instagram}</span>
            <span className="round"><Icon name="up"/></span>
          </a>
        </div>
        <div className="contact-row">
          <a href={facebook} target="_blank" rel="noopener noreferrer">
            <ChannelIcon name="facebook"/>
            <span><small>Facebook</small>Oštrica Tradicije</span>
            <span className="round"><Icon name="up"/></span>
          </a>
        </div>
      </address>
      <Link className="link contact-faq" href="/cesta-pitanja">Česta pitanja <Icon name="arrow"/></Link>
    </div>
  </section>
}
