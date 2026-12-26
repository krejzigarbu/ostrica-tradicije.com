import Link from 'next/link'
import { notFound } from 'next/navigation'
import { guidePage } from '@/catalog'
import { Icon } from '@/components/common'
import { Cover } from './Cover'
import { GuideCards, guideUrl, origin } from './Guides'
import './journal.css'

type Props = {searchParams:Promise<Record<string,string|string[]|undefined>>}
async function load({searchParams}:Props) {
  const {tema='',strana='1'}=await searchParams
  if (typeof tema!=='string' || typeof strana!=='string' || !/^[1-9]\d{0,6}$/.test(strana)) notFound()
  const page=Number(strana)
  const result=await guidePage(tema,page)
  if ((tema || page>1) && !result.items.length) notFound()
  return {...result,topic:tema,page}
}
export async function generateMetadata(props:Props) {
  const {topic,page,slides,items}=await load(props)
  const title=['Blog',topic,page>1?'Strana '+page:''].filter(Boolean).join(' · ')
  const description='Blog o izboru i održavanju noževa. Upoznaj materijale, završne obrade i modele iz ponude.'
  const url=new URL(guideUrl(topic,page),origin)
  const photo=(slides[0] || items[0])?.image
  return {title,description,metadataBase:origin,alternates:{canonical:url},
    openGraph:{title,description,url,images:photo?[{url:photo.src,alt:photo.alt}]:[]}}
}

export default async function Journal(props:Props) {
  const {slides,items,topics,topic,page,pages}=await load(props)
  return <>
    {!!slides.length && <Cover slides={slides}/>}
    <section className="block journal-list" id="vodici">
      <div className="sectionHead">
        <h1>Blog</h1>
        {topics.length>1 && <div className="journal-topics" role="group" aria-label="Teme bloga">
          {['',...topics].map(t=><Link href={guideUrl(t)+'#vodici'} key={t}
            aria-current={t===topic?'page':undefined}>{t || 'Sve teme'}</Link>)}
        </div>}
      </div>
      {items.length ? <GuideCards items={items} key={topic+':'+page}/> : <p>Još nema objavljenih članaka.</p>}
      {pages>1 && <div className="journal-pages">
        {page>1 && <Link className="round" href={guideUrl(topic,page-1)+'#vodici'} aria-label="Prethodna strana"><Icon name="back"/></Link>}
        <span>{page} / {pages}</span>
        {page<pages && <Link className="round" href={guideUrl(topic,page+1)+'#vodici'} aria-label="Sledeća strana"><Icon name="arrow"/></Link>}
      </div>}
    </section>
  </>
}
