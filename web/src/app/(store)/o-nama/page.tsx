import { cache } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { getPayload } from 'payload'
import config from '@payload-config'
import type { Media } from '@/payload-types'
import { BladeDrawing, Icon } from '@/components/common'
import './about.css'

const origin = new URL(process.env.SITE_URL || 'http://127.0.0.1:3100')
const url = new URL('/o-nama', origin)
const about = cache(async () => {
  const payload = await getPayload({config})
  return payload.findGlobal({slug:'about', depth:1, overrideAccess:false})
})

function photo(media:Media | number | null | undefined, fallback:string, alt:string) {
  return media && typeof media==='object' && media.url
    ? {src:media.url,alt:media.alt}
    : {src:'/o-nama/'+fallback,alt}
}
function cover(media?:Media | number | null) {
  return photo(media,'izbor.png','Nož sa drvenom drškom u rukama prodavca iznad drvenog pulta')
}

export async function generateMetadata() {
  const data = await about()
  const title = 'O nama'
  const description = data.intro.replaceAll('**','').slice(0,180)
  const image = cover(data.cover)
  return {title,description,metadataBase:origin,alternates:{canonical:url},
    openGraph:{title,description,url,images:[{url:image.src,alt:image.alt}]}}
}

// Only paired ** markers add emphasis. React escapes the rest as plain text.
function Copy({text}:{text:string}) {
  return <p>{text.split(/\*\*([^*]+)\*\*/g).map((part,i)=>i%2 ? <strong key={i}>{part}</strong> : part)}</p>
}

export default async function AboutPage() {
  const data = await about()
  const hero = cover(data.cover)
  const detail = photo(data.photo,'detalj.jpg','Detalj drvene drške, sečiva i kožne futrole')
  return <div className="about">
    <section className="about-hero">
      <div className="about-visual">
        <Image src={hero.src} alt={hero.alt} fill sizes="100vw" loading="eager" fetchPriority="high"/>
      </div>
      <div className="about-intro">
        <div className="kicker"><b className="mark"/>O nama</div>
        <h1><span><b>Oštrica</b></span> <span><b>Tradicije</b></span></h1>
        <Copy text={data.intro}/>
        <a className="link about-scroll" href="#prica">
          <span className="round"><Icon name="down"/></span>Naša priča
        </a>
      </div>
    </section>
    <section className="about-row about-story" id="prica" aria-label="Naša priča">
      <div className="about-date" aria-hidden="true">
        <div className="about-year">{data.year}<i>.</i></div>
        <div className="about-scale"/>
      </div>
      <Copy text={data.story}/>
    </section>
    <section className="about-row about-selection">
      <div className="about-detail">
        <Image src={detail.src} alt={detail.alt} fill sizes="(max-width: 720px) 90vw, 40vw"/>
      </div>
      <div className="about-copy">
        <h2>Kako biramo noževe</h2>
        <Copy text={data.selection}/>
        <blockquote><Copy text={data.belief}/></blockquote>
      </div>
    </section>
    <section className="about-row about-mission">
      <div><h2>Naša misija</h2><BladeDrawing className="about-drawing"/></div>
      <div className="about-copy">
        <Copy text={data.mission}/>
        <div className="about-welcome"><Copy text={data.welcome}/></div>
        <Link className="cta" href="/proizvodi">Pogledaj ponudu <Icon name="arrow"/></Link>
      </div>
    </section>
  </div>
}
