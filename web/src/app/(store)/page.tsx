import Link from 'next/link'
import { articles, categories, products, featured } from '@/catalog'
import { Gallery, Selection } from '@/components/Store'
import { Icon, Picture } from '@/components/common'

export default async function Home(){
 const [groups,items,slides,posts]=await Promise.all([categories(),products(),featured(),articles()])
 return <>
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
