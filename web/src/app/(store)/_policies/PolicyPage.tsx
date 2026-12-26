import { cache } from 'react'
import Link from 'next/link'
import { getPayload } from 'payload'
import config from '@payload-config'
import { contact } from '@/catalog'
import { policies, type PolicyName } from '@/collections/policies'
import type { Policy } from '@/payload-types'
import { Icon } from '@/components/common'
import { Diagram } from './Diagram'
import { Contents } from './Contents'
import './policies.css'

const origin = new URL(process.env.SITE_URL || 'http://127.0.0.1:3100')
const readPolicies = cache(async () => {
  const db = await getPayload({ config })
  return db.findGlobal({ slug: 'policies', depth: 0, overrideAccess: false })
})

export async function policyMetadata(name: PolicyName) {
  const page = policies[name]
  const title = page.title.join(' ')
  const description = (await readPolicies())[page.intro[0]]
  const url = new URL(page.path, origin)
  return { title, description, metadataBase: origin, alternates: { canonical: url },
    openGraph: { title, description, url } }
}

function Seller({ data, email }: { data: Policy, email: string }) {
  return <address className="policy-seller">
    {data.seller && <strong>{data.seller}</strong>}
    {data.office && <span>{data.office}</span>}
    {data.registration && <span>Matični broj {data.registration}</span>}
    {data.taxId && <span>PIB {data.taxId}</span>}
    {data.phone && <a href={'tel:' + data.phone.replace(/[^+0-9]/g,'')}>{data.phone}</a>}
    <a href={'mailto:' + email}>{email}</a>
  </address>
}

function Email({ email, subject, body }: { email: string, subject: string, body: string }) {
  const url = 'mailto:' + email + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body)
  return <a className="link policy-action" href={url} aria-label={'Napiši imejl — ' + subject}>Napiši imejl <Icon name="up"/></a>
}

function SectionLinks({ id, data, email }: { id: string, data: Policy, email: string }) {
  switch (id) {
    case 'reklamacija':
      return <>
        <Seller data={data} email={email}/>
        <Email email={email} subject="Reklamacija" body={'Proizvod i broj porudžbine\r\n\r\nOpis problema\r\n\r\nPredloženo rešenje\r\n\r\nKontakt za odgovor\r\n'}/>
      </>
    case 'odustanak':
      return <Email email={email} subject="Odustanak od ugovora" body={'Ovim izjavljujem da odustajem od ugovora o kupovini sledeće robe.\r\n\r\nProizvod i broj porudžbine\r\n\r\nDatum prijema\r\n\r\nIme, prezime i adresa kupca\r\n\r\nDatum izjave\r\n'}/>
    case 'vracanje':
      return data.returnAddress
        ? <p><strong>Adresa za povraćaj</strong><br/>{data.returnAddress}</p>
        : <p>Za adresu za povraćaj <a href={'mailto:' + email}>piši nam</a>.</p>
    case 'spor':
      return <a href="https://vansudsko.must.gov.rs/">Platforma za vansudsko rešavanje sporova</a>
    case 'prodavac':
    case 'rukovalac':
      return <Seller data={data} email={email}/>
    case 'isporuka':
      return <Link href="/dostava-i-placanje">Cena dostave i način plaćanja</Link>
    case 'zastita':
      return <Link href={policies.returns.path}>Reklamacije i povraćaj</Link>
    case 'porucivanje':
      return <Link href={policies.privacy.path}>Kako koristimo tvoje podatke</Link>
    case 'zahtev':
      return <>
        <a href="https://poverenik.rs/zastita-podataka/kako-da-ostvarite-svoja-prava/?script=lat">Uputstvo Poverenika</a>
        <Email email={email} subject="Zahtev u vezi sa ličnim podacima" body="Moj zahtev se odnosi na "/>
      </>
    default: return null
  }
}

export async function PolicyPage({ name }: { name: PolicyName }) {
  const [data, { email }] = await Promise.all([readPolicies(), contact()])
  const page = policies[name]
  return <div className="policy">
    <div className="policy-cover">
      <div className="policy-heading">
        <div className="kicker"><b className="mark"/>Informacije za kupce</div>
        <h1><span><b>{page.title[0]}</b></span> <span><b>{page.title[1]}</b></span></h1>
        <p>{data[page.intro[0]]}</p>
      </div>
      <Diagram name={name}/>
    </div>
    <div className="policy-body">
      <Contents items={page.sections.map(([id, label]) => ({ id, label }))}/>
      <div className="policy-text">
        {page.sections.map(([id, heading]) => <section key={id} id={id} aria-labelledby={id+'-title'} tabIndex={-1}>
          <h2 id={id+'-title'}>{heading}</h2>
          {data[id].split(/\n\s*\n/).map((paragraph, i) => <p key={i}>{paragraph.trim()}</p>)}
          <SectionLinks id={id} data={data} email={email}/>
        </section>)}
        <div className="policy-end">
          <Link className="cta" href="/kontakt">Kontakt <Icon name="arrow"/></Link>
          <a className="link" href="#vrh">Na vrh <Icon name="top"/></a>
        </div>
      </div>
    </div>
  </div>
}
