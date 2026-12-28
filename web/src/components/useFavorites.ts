import { useEffect, useState } from 'react'
import type { Favorite } from '@/catalog'
import { maxProducts } from '@/commerce/model'
import { favoritesKey, parseFavorites, readStored, watchStored, writeStored } from '@/commerce/storage'

type Entry = Favorite | {id:number}
const storageWarning = 'Pregledač ne dozvoljava čuvanje omiljenih proizvoda posle osvežavanja.'

export function useFavorites() {
  const [saved,setSaved] = useState<Entry[]>([])
  const [warning,warn] = useState('')
  const [failed,setFailed] = useState(false)

  useEffect(()=>watchStored(favoritesKey,()=>{
    const ids = readStored(favoritesKey, parseFavorites)
    if (!ids) return warn(storageWarning)
    warn('')
    setFailed(false)
    setSaved(ids.map(id=>({id})))
  }),[])

  // Srca i brojač rade odmah. Podatke za prikaz uzimamo samo iz javnog kataloga.
  useEffect(()=>{
    const missing = saved.filter(item=>!('title' in item)).map(item=>item.id)
    if (!missing.length || failed) return
    const controller = new AbortController()
    async function resolve() {
      const response = await fetch('/api/omiljeni',{
        method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(missing),signal:controller.signal,
      })
      if (!response.ok) throw Error()
      const products:Favorite[] = await response.json()
      if (controller.signal.aborted) return
      if (!Array.isArray(products) || !products.every(p=>missing.includes(p?.id) &&
          typeof p.title === 'string' && typeof p.slug === 'string')) throw Error()
      const byId = new Map(products.map(p=>[p.id,p]))
      const next = saved.flatMap(item=>'title' in item ? item : byId.get(item.id) ?? [])
      if (next.length !== saved.length) {
        const expected = JSON.stringify(saved.map(p=>p.id))
        if (!writeStored(favoritesKey,next.map(p=>p.id),expected)) warn(storageWarning)
      }
      setSaved(next)
    }
    resolve().catch(()=>{ if (!controller.signal.aborted) setFailed(true) })
    return ()=>controller.abort()
  },[saved,failed])

  function save(item:Favorite) {
    const next = saved.some(p=>p.id===item.id) ? saved.filter(p=>p.id!==item.id) : [...saved,item]
    if (next.length > maxProducts) {
      warn('Možeš sačuvati najviše '+maxProducts+' omiljenih proizvoda.')
      return
    }
    warn(writeStored(favoritesKey,next.map(p=>p.id)) ? '' : storageWarning)
    setFailed(false)
    setSaved(next)
  }

  return {saved,save,warning,failed,retry:()=>setFailed(false)}
}
