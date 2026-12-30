import Link from 'next/link'
import { notFound } from 'next/navigation'
import { article, articles } from '@/catalog'
import { Breadcrumbs, StructuredData, seller } from '@/components/StructuredData'
import { absolute } from '@/site'
import { snippet } from '@/seo'
import { Icon, Picture, ProductPrice } from '@/components/common'
import { Add, Cards, Heart } from '@/components/Store'
import { GuideCards, guideUrl, origin } from '../Guides'
import { Reading } from '../Reading'
import '../journal.css'

type Props={params:Promise<{slug:string}>}
export async function generateMetadata({params}:Props) {
  const p=await article((await params).slug)
  if (!p) notFound()
  const {title,description}=snippet({...p,description:p.summary?.trim() || p.body})
  const url=new URL('/blog/'+p.slug,origin)
  return {title:{absolute:title},description,metadataBase:origin,alternates:{canonical:url},
    openGraph:{type:'article',title,description,url,images:p.image?[{url:p.image.src,alt:p.image.alt}]:[]}}
}

function Paragraphs({text}:{text:string}) {
  return text.trim().split(/\r?\n\s*\r?\n/).map((part,i)=><p key={i}>{part}</p>)
}

export default async function Post({params}:Props) {
  const p=await article((await params).slug)
  if (!p) notFound()
  const more=await articles(p.slug)
  const topic=p.topic?.trim() || 'Iz beležnice'
  const [first]=p.relatedProducts
  const hasProducts=p.relatedProducts.length>0
  const hasIndex=p.sections.length>0 || hasProducts
  return <>
    <StructuredData data={{'@type':'BlogPosting',headline:p.title,mainEntityOfPage:absolute('/blog/'+p.slug),
      image:p.image ? absolute(p.image.src) : undefined,inLanguage:'sr-Latn',publisher:seller,
      dateModified:p.updatedAt,description:p.summary || undefined}}/>
    <Breadcrumbs items={[['Blog','/blog'],[p.title,'/blog/'+p.slug]]}/>
    <Reading key={p.id}>
      <div className="reading-lead">
        <div className="reading-image"><Picture photo={p.image} priority/></div>
        <div className="reading-intro">
          <Link href="/blog" className="link"><Icon name="back"/>Nazad na blog</Link>
          <div className="reading-meta"><Link href={guideUrl(topic)+'#vodici'}>{topic}</Link>
            <span><Icon name="clock"/>{p.minutes} min čitanja</span>
          </div>
          <h1>{p.title}</h1>
          {p.summary && <p>{p.summary}</p>}
        </div>
      </div>
      <div className={'reading-layout'+(hasIndex?'':' solo')}>
        {hasIndex && <aside aria-label="Sadržaj članka">
          <div className="kicker"><b className="mark"/>U članku</div>
          {p.sections.map((s,i)=><a key={s.id || i} href={'#deo-'+(i+1)}>
            <b>{String(i+1).padStart(2,'0')}</b>{s.heading}</a>)}
          {hasProducts && <a href="#modeli"><Icon name="down"/>Povezani proizvodi</a>}
        </aside>}
        <div className="reading-copy">
          <Paragraphs text={p.body}/>
          {p.sections.map((s,i)=><section key={s.id || i} id={'deo-'+(i+1)}>
            <h2>{s.heading}</h2>
            <Paragraphs text={s.text}/>
            {s.photo && <figure>
              <Picture photo={s.photo}/>
              {s.caption && <figcaption>{s.caption}</figcaption>}
            </figure>}
            {s.tip && <div className="reading-tip"><strong>Savet</strong><Paragraphs text={s.tip}/></div>}
          </section>)}
        </div>
      </div>
    </Reading>
    {hasProducts && <section className="block journal-related" id="modeli">
      <div className="sectionHead"><h2>Povezani proizvodi</h2>
        <Link href="/proizvodi" className="link">Svi proizvodi <Icon name="arrow"/></Link>
      </div>
      {p.relatedProducts.length===1 ? <div className="journal-model">
        <Link className="cover" href={'/noz/'+first.slug} aria-label={first.title}><Picture photo={first.image}/></Link>
        <div>
          <small>{first.categories[0]?.title}</small>
          <h3><Link href={'/noz/'+first.slug}>{first.title} <Icon name="up"/></Link></h3>
          <strong><ProductPrice item={first}/></strong>
          <div className="actions"><Add item={first}/><Heart item={first}/></div>
        </div>
      </div> : <Cards items={p.relatedProducts}/>}
    </section>}
    {!!more.length && <section className="block journal-more">
      <div className="sectionHead"><h2>Čitaj dalje</h2><Link href="/blog" className="link">Svi članci <Icon name="arrow"/></Link></div>
      <GuideCards items={more}/>
    </section>}
  </>
}
