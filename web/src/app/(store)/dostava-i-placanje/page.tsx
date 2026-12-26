import { cache } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { getPayload } from 'payload'
import config from '@payload-config'
import { delivery, InputError } from '@/commerce/checkout'
import { freeAbove } from '@/commerce/model'
import { Icon, price } from '@/components/common'
import './delivery.css'

const origin = new URL(process.env.SITE_URL || 'http://127.0.0.1:3100')
const url = new URL('/dostava-i-placanje', origin)
const title = 'Dostava i plaćanje'
const details = cache(async () => {
  const payload = await getPayload({ config })
  const { photo, ...data } = await payload.findGlobal({ slug: 'delivery', depth: 1, overrideAccess: false })
  const image = photo && typeof photo === 'object' && photo.url
    ? { url: photo.url, alt: photo.alt }
    : { url: '/dostava/paket.png', alt: 'Crni paket sa narandžastom trakom i kožna futrola' }
  return { ...data, image }
})

export async function generateMetadata() {
  const { intro, image } = await details()
  return {
    title, description: intro, metadataBase: origin, alternates: { canonical: url },
    openGraph: { title, description: intro, url, images: [image] },
  }
}

function paidRate() {
  try {
    return delivery(freeAbove)
  } catch (error) {
    if (error instanceof InputError) return null
    throw error
  }
}

function Rates() {
  const rate = paidRate()
  return <section id="cena-dostave" className="delivery-rates" aria-labelledby="rate-title">
    <div>
      <h2 id="rate-title">Cena dostave</h2>
      <p>Dostava je besplatna kada vrednost proizvoda u korpi pređe <strong>{price(freeAbove)}</strong>. Ukupan iznos vidiš pre slanja porudžbine.</p>
    </div>
    <div>
      <table aria-label="Cena dostave prema vrednosti proizvoda">
        <thead><tr><th scope="col">Vrednost proizvoda</th><th scope="col">Dostava</th></tr></thead>
        <tbody>
          <tr>
            <th scope="row">Do {price(freeAbove)} <span>uključujući i taj iznos</span></th>
            <td>{rate ? price(rate.shipping) : 'Plaća se'}{rate?.testRate && <span>Probna tarifa</span>}</td>
          </tr>
          <tr><th scope="row">Preko {price(freeAbove)}</th><td>Besplatna</td></tr>
        </tbody>
      </table>
      {!rate && <p>Za tačnu cenu dostave <Link href="/kontakt">piši nam</Link>.</p>}
    </div>
  </section>
}

export default async function DeliveryPage() {
  const data = await details()
  const steps = [
    { icon: 'cart', heading: 'Izaberi proizvode', text: data.order },
    { icon: 'truck', heading: 'Unesi adresu', text: data.address },
    { icon: 'cash', heading: 'Plati pri preuzimanju', text: data.payment },
  ] as const

  return <div className="delivery">
    <section className="delivery-hero">
      <div className="delivery-photo">
        <Image src={data.image.url} alt={data.image.alt} fill sizes="(max-width: 720px) 100vw, 65vw"
          loading="eager" fetchPriority="high"/>
      </div>
      <div className="delivery-intro">
        <div className="kicker"><b className="mark"/>Informacije za kupce</div>
        <h1><span><b>Dostava</b></span> <span><b>i plaćanje</b></span></h1>
        <p>{data.intro}</p>
        <a href="#cena-dostave" className="link"><span className="round"><Icon name="down"/></span>Cena dostave</a>
      </div>
    </section>
    <Rates/>
    <section className="delivery-process" aria-labelledby="process-title">
      <h2 id="process-title">Od korpe do preuzimanja</h2>
      <ol>
        {steps.map(step => <li key={step.icon}>
          <div className="delivery-node"><Icon name={step.icon}/></div>
          <h3>{step.heading}</h3>
          <p>{step.text}</p>
        </li>)}
      </ol>
      <div className="delivery-help">
        <p>Imaš pitanje o dostavi ili plaćanju?</p>
        <Link className="cta" href="/kontakt">Piši nam <Icon name="arrow"/></Link>
      </div>
    </section>
  </div>
}
