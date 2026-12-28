'use client'
import { createContext, useContext, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { motion, MotionConfig } from 'motion/react'
import type { Favorite, Item } from '@/catalog'
import { Icon, Picture, ProductPrice } from './common'
import { CartContext, CartSummary, useBasket } from './Cart'
import { Header, MobileMenu, ProductSearch } from './Header'
import { Footer, type FooterInfo } from './Footer'
import { Directory } from './Directory'
import { useFavorites } from './useFavorites'

type Group=FooterInfo['groups'][number]
type View='menu'|'search'|'cart'|'saved'|'directory'
const titles:Record<View,string>={menu:'Meni',search:'Pretraga',cart:'Korpa',saved:'Omiljeni',directory:'Modeli i članci'}
const Store=createContext<{add:(p:Item,quantity:number)=>void;save:(p:Favorite)=>void;saved:{id:number}[]} | null>(null)

export function Frame({groups,contacts,year,children}:FooterInfo & {children:ReactNode}){
 const {saved,save,warning,failed,retry}=useFavorites()
 const basket=useBasket()
 const [view,open]=useState<View|null>(null)
 const drawer=useRef<HTMLDialogElement>(null)
 const close=()=>drawer.current?.close()
 useLayoutEffect(()=>{
   const panel=drawer.current
   if(!panel || !view)return
   if(!panel.open)panel.showModal()
   panel.querySelector<HTMLElement>(view==='search'?'input':'button')?.focus({preventScroll:true})
   panel.scrollTo(0,0)
 },[view])
 function add(item:Item,quantity:number){
   if (!item.available || !Number.isSafeInteger(quantity) || quantity < 1) return
   basket.add(item.id,quantity)
   open('cart')
 }
 const path=usePathname()
 const navigation={groups,path,count:basket.count,saved:saved.length,open}
 return <MotionConfig reducedMotion="user"><Store.Provider value={{add,save,saved}}><CartContext.Provider value={basket}>
   <Header {...navigation} initializing={basket.pending && basket.count===0}/>
   <main>{children}</main>
   <Footer groups={groups} contacts={contacts} year={year} open={open} count={basket.count} path={path}/>
   <dialog ref={drawer} data-view={view} aria-label={view ? titles[view] : undefined} onClose={()=>open(null)}
     onClick={e=>{if(e.target===drawer.current || (e.target as Element).closest('a'))close()}}>
    {view==='menu'?<MobileMenu {...navigation} close={close}/>:view && <div id="panel">
     <div className="panelHead"><h2>{titles[view]}</h2><button className="round" aria-label="Zatvori" onClick={close}><Icon name="close"/></button></div>
     {view==='directory'&&<Directory/>}
     {view==='search'&&<ProductSearch close={close}/>}
     {view==='saved'&&<>
       {warning&&<p role="status">{warning}</p>}
       {failed ? <><p role="alert">Ne možemo da učitamo omiljene proizvode.</p>
         <button className="outline" onClick={retry}>Pokušaj ponovo</button></>
         : saved.some(p=>!('title' in p))&&<p role="status">Učitavamo omiljene proizvode…</p>}
       {!saved.length&&<p>Još nema omiljenih proizvoda.</p>}
       {saved.map(p=>'title' in p&&<div className="savedRow" key={p.id}>
         <Link href={'/noz/'+p.slug} className="row"><Picture photo={p.image}/>{p.title}</Link><Heart item={p}/>
       </div>)}
     </>}
     {view==='cart'&&<><CartSummary/><button className="basket-close" onClick={close}>Nastavi kupovinu</button></>}
    </div>}
   </dialog>
 </CartContext.Provider></Store.Provider></MotionConfig>
}

export function Heart({item}:{item:Favorite}){
 const {saved,save}=useContext(Store)!
 return <button className="round love" aria-label={'Omiljeni, '+item.title} aria-pressed={saved.some(x=>x.id===item.id)} onClick={()=>save(item)}><Icon name="heart"/></button>
}
export function Add({item,quick=false,quantity=1}:{item:Item,quick?:boolean,quantity?:number}){
 const {add}=useContext(Store)!
 if(!item.available)return quick?null:<strong>Trenutno nedostupno</strong>
 return <button className={quick?'round quick':'cta'} aria-label={'Dodaj u korpu, '+item.title} onClick={()=>add(item,quantity)}>{!quick&&'Dodaj u korpu'}<Icon name={quick?'plus':'cart'}/></button>
}
export function Gallery({items}:{items:Item[]}){
 const [active,set]=useState(0)
 const zoom=useRef<HTMLDialogElement>(null)
 const start=useRef<{x:number,y:number}|null>(null)
 if(!items.length)return null
 const i=active%items.length,p=items[i]
 const move=(d:number)=>set((i+d+items.length)%items.length)
 const [first,...rest]=p.title.split(' ')
 return <section className="showcase" aria-label="Izdvojeni modeli" tabIndex={0}
  onTouchStart={e=>{const t=e.touches[0];start.current={x:t.clientX,y:t.clientY}}}
  onTouchEnd={e=>{const t=e.changedTouches[0],s=start.current;if(s&&Math.abs(t.clientX-s.x)>55&&Math.abs(t.clientY-s.y)<45)move(t.clientX<s.x?1:-1);start.current=null}}
  onKeyDown={e=>{if(!zoom.current?.open && ['ArrowLeft','ArrowRight'].includes(e.key))move(e.key==='ArrowLeft'?-1:1)}}>
   <div id="stage" aria-live="polite"><div className="scene live" key={p.id}>
    <div className={'visual shot'+i}>
     <motion.div className="art" initial={false} whileHover={{scale:1.035}} transition={{duration:.8}}>
      <Picture photo={p.image} className="mainPhoto" priority/>
      <div className="embers">{Array.from({length:12},(_,n)=><i key={n} style={{left:(n*31%97)+'%',bottom:(n%4*14+4)+'%',animationDelay:n*.13+'s'}}/>)}</div>
     </motion.div>
     <button className="loupe" aria-label="Uvećaj" onClick={()=>zoom.current?.showModal()}><Icon name="zoom"/></button>
    </div>
    <div className={'pitch'+(p.title.length>14?' long':'')}>
     <div className="kicker"><b className="mark"/>Izdvojeni model</div>
     <h1><span><b>{first}</b></span>{rest.length>0&&<> <span><b>{rest.join(' ')}</b></span></>}</h1>
     <div className="price"><ProductPrice item={p}/></div>
     <div className="actions"><Link className="cta" href={'/noz/'+p.slug}>Pogledaj model <Icon name="arrow"/></Link><Heart item={p}/></div>
    </div>
   </div></div>
   {items.length>1&&<div className="heroBase"><div className="slider">
    <button className="round" aria-label="Prethodni model" onClick={()=>move(-1)}><Icon name="back"/></button>
    <button className="round" aria-label="Sledeći model" onClick={()=>move(1)}><Icon name="arrow"/></button>
    <div className="progress"><strong>0{i+1}</strong><span><i style={{width:100/items.length+'%',transform:'translateX('+i*100+'%)'}}/></span>0{items.length}</div>
   </div><div className="thumbs">{items.map((x,j)=><button key={x.id} aria-label={x.title} aria-pressed={j===i}
     onPointerEnter={event=>{if(event.pointerType==='mouse')set(j)}} onClick={()=>set(j)}><Picture photo={x.image}/></button>)}</div></div>}
   <dialog id="zoom" ref={zoom} aria-label={p.title} onClick={()=>zoom.current?.close()}><button className="round" aria-label="Zatvori"><Icon name="close"/></button><Picture photo={p.image}/></dialog>
 </section>
}
export function Cards({items,catalog=false}:{items:Item[],catalog?:boolean}){
 if(!items.length)return <p>Nema proizvoda za ovaj izbor.</p>
 return <div className="cards">{items.map(p=><article key={p.id}>
   <Link className="product" href={'/noz/'+p.slug}><div className="cover">
     {catalog && <span className="catalog-ambient" aria-hidden="true"><Picture photo={p.image}/></span>}
     <Picture photo={p.image}/>
   </div>
   <small>{p.categories[0]?.title}</small><h3>{p.title}</h3>
   {catalog && <div className="catalog-summary"><p>{p.description}</p>Šifra {p.sku}</div>}
   <strong><ProductPrice item={p}/></strong>
   {catalog ? <span className="catalog-stock" data-available={p.available}>{p.available?'Dostupno':'Nedostupno'}</span>
     : !p.available&&<small>Nedostupno</small>}</Link>
   <Heart item={p}/><Add item={p} quick/>
 </article>)}</div>
}
export function Selection({items,groups}:{items:Item[],groups:Group[]}){
 const [group,filter]=useState(''),[sort,order]=useState(0),[more,expand]=useState(false)
 const list=items.filter(p=>!group||p.categories.some(c=>c.slug===group)).sort((a,b)=>sort*(a.price-b.price))
 return <section className="block" id="ponuda">
  <div className="sectionHead"><h2>Proizvodi</h2><select aria-label="Sortiraj" value={sort} onChange={e=>order(+e.target.value)}><option value="0">Izdvojeno</option><option value="1">Cena rastuće</option><option value="-1">Cena opadajuće</option></select></div>
  <div className="filters">{[{slug:'',title:'Sve'},...groups].map(c=><button key={c.slug} aria-pressed={group===c.slug} onClick={()=>{filter(c.slug);expand(false)}}>{c.title}</button>)}</div>
  <Cards items={list.slice(0,more?12:4)}/>
  {list.length>4&&!more?<button className="outline more" onClick={()=>expand(true)}>Prikaži još <Icon name="down"/></button>:<Link href={group?'/kategorije/'+group:'/proizvodi'} className="link mt-8">Cela ponuda <Icon name="arrow"/></Link>}
 </section>
}
