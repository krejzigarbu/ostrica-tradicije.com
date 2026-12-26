import Link from 'next/link'
import type { Guide } from '@/catalog'
import { Icon, Picture } from '@/components/common'

export const origin = new URL(process.env.SITE_URL || 'http://127.0.0.1:3100')
export function guideUrl(topic='',page=1) {
  const query = new URLSearchParams()
  if (topic) query.set('tema',topic)
  if (page>1) query.set('strana',String(page))
  return '/blog'+(query.size?'?'+query:'')
}

export function GuideCards({items}:{items:Guide[]}) {
  return <div className="journal-grid">{items.map(p=>
    <Link className="journal-card" key={p.slug} href={'/blog/'+p.slug}>
      <div className="cover"><Picture photo={p.image}/></div>
      <small>{p.topic}</small>
      <h3>{p.title}<Icon name="up"/></h3>
      {p.summary && <p>{p.summary}</p>}
    </Link>)}</div>
}
