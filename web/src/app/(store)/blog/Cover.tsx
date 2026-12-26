'use client'

import Link from 'next/link'
import { useRef, useState } from 'react'
import type { Guide } from '@/catalog'
import { Icon, Picture } from '@/components/common'

export function Cover({slides}:{slides:Guide[]}) {
  const [index,setIndex]=useState(0)
  const touch=useRef<{clientX:number,clientY:number} | null>(null)
  const current=index%slides.length
  const guide=slides[current]
  const move=(by:number)=>setIndex(i=>(i+by+slides.length)%slides.length)
  return <section className="journal-cover" aria-label="Izdvojeni članci"
    onKeyDown={e=>{
      if (e.key==='ArrowRight') move(1)
      if (e.key==='ArrowLeft') move(-1)
    }}
    onTouchStart={e=>{touch.current=e.touches[0]}}
    onTouchEnd={e=>{
      if (!touch.current) return
      const dx=e.changedTouches[0].clientX-touch.current.clientX
      const dy=e.changedTouches[0].clientY-touch.current.clientY
      if (Math.abs(dx)>55 && Math.abs(dy)<Math.abs(dx)*0.65) move(dx<0 ? 1 : -1)
      touch.current=null
    }}>
    <div className="journal-art" key={guide.slug}><Picture photo={guide.image} priority/></div>
    <div className="journal-caption" aria-live="polite" aria-atomic="true">
      <div key={guide.slug}>
        <div className="kicker"><b className="mark"/>Izdvojeni članak</div>
        <h2>{guide.title}</h2>
        {guide.summary && <p>{guide.summary}</p>}
        <Link className="cta" href={'/blog/'+guide.slug}>Pročitaj članak <Icon name="arrow"/></Link>
      </div>
    </div>
    {slides.length>1 && <div className="slider">
      <div className="progress"><strong>0{current+1}</strong>
        <span><i style={{width:100/slides.length+'%',transform:'translateX('+current*100+'%)'}}/></span>
        0{slides.length}</div>
      <button className="round" aria-label="Prethodni članak" onClick={()=>move(-1)}><Icon name="back"/></button>
      <button className="round" aria-label="Sledeći članak" onClick={()=>move(1)}><Icon name="arrow"/></button>
    </div>}
  </section>
}
