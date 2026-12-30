import Link from 'next/link'
import { articles, categories, products, featured, contact } from '@/catalog'
import { StructuredData, seller } from '@/components/StructuredData'
import { homeTitle, homeDescription, storeName } from '@/seo'
import { absolute } from '@/site'
import { Gallery, Selection } from '@/components/Store'
import { Icon, Picture } from '@/components/common'

export async function generateMetadata(){
 const image=(await featured())[0]?.image
 const title=homeTitle+' | '+storeName
 return {title:{absolute:title},description:homeDescription,alternates:{canonical:absolute('/')},
  openGraph:{type:'website',siteName:storeName,title,description:homeDescription,
   url:absolute('/'),images:image?[{url:image.src,alt:image.alt}]:[]}}
}

export default async function Home(){
 const [groups,items,slides,posts,{email,instagram}]=await Promise.all([categories(),products(),featured(),articles(),contact()])
 return <>
  <StructuredData data={{...seller,email,sameAs:['https://www.instagram.com/'+instagram+'/']}}/>
  <StructuredData data={{'@type':'WebSite',name:storeName,url:absolute('/'),inLanguage:'sr-Latn',publisher:seller}}/>
  {slides.length?<Gallery items={slides}/>:<div className="inner"><h1>Oštrica Tradicije</h1><Link href="/proizvodi" className="link">Svi proizvodi <Icon name="arrow"/></Link></div>}
  <section className="block categories" id="kategorije">
    <div className="sectionHead"><h2>Kategorije</h2><Link href="/proizvodi" className="link">Svi proizvodi <Icon name="arrow"/></Link></div>
    <div className="tiles">{groups.map((c,i)=><Link key={c.slug} className="tile" href={'/kategorije/'+c.slug}>
      <Picture photo={c.image}/><span className="tileIndex">{String(i+1).padStart(2,'0')}</span>
      <span className="caption">{c.title}<i className="round"><Icon name="up"/></i></span>
    </Link>)}</div>
  </section>
  <Selection items={items} groups={groups}/>
  {!!posts.length && <section className="block" id="vodici">
   <div className="sectionHead"><h2>Blog</h2><Link href="/blog" className="link">Svi članci <Icon name="arrow"/></Link></div>
   <div className="stories">{posts.map(p=><Link key={p.slug} href={'/blog/'+p.slug}>
     <div className="cover"><Picture photo={p.image}/></div><small>{p.topic}</small><span className="caption">{p.title}<Icon name="up"/></span>
   </Link>)}</div>
  </section>}
 </>
}
