'use client'

import { motion, useScroll } from 'motion/react'
import { useRef, type ReactNode } from 'react'

export function Reading({children}:{children:ReactNode}) {
  const target=useRef<HTMLElement>(null)
  const {scrollYProgress}=useScroll({target,offset:['start start','end end']})
  return <article className="reading" ref={target}>
    <motion.div className="reading-line" aria-hidden="true" style={{scaleX:scrollYProgress}}/>
    {children}
  </article>
}
