import { cache } from 'react'
import { getPayload } from 'payload'
import config from '@payload-config'
import { freeAbove } from '@/commerce/model'
import { price } from '@/components/common'
import { Diagram } from '../_policies/Diagram'
import { Questions } from './Questions'
import { Answers } from '@/components/StructuredData'
import '../_policies/policies.css'
import './faq.css'

const origin = new URL(process.env.SITE_URL || 'http://127.0.0.1:3100')
const url = new URL('/cesta-pitanja', origin)
const faq = cache(async () => {
  const db = await getPayload({ config })
  return db.findGlobal({ slug: 'faq', depth: 0, overrideAccess: false })
})

export async function generateMetadata() {
  const title = 'Česta pitanja'
  const { intro: description } = await faq()
  return { title, description, metadataBase: origin, alternates: { canonical: url },
    openGraph: { title, description, url } }
}

export default async function FaqPage() {
  const { intro, items } = await faq()
  const questions = items.map(item => ({
    ...item, topic: item.topic.trim(), answer: item.answer.replaceAll('[prag]', price(freeAbove)),
  }))
  return <div className="policy faq">
    <Answers items={questions}/>
    <Questions items={questions} intro={intro}><Diagram name="faq"/></Questions>
  </div>
}
