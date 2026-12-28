import { maxProducts, validCartItem, validProductId, type CartItem } from './model'

export type Basket = {items:CartItem[], key:string}
export const basketKey = 'ot-basket-v1'
export const favoritesKey = 'ot-favorites-v1'
export const emptyBasket:Basket = {items:[], key:''}

export function parseBasket(data:unknown): Basket {
  if (!data || typeof data !== 'object' || !('key' in data) || typeof data.key !== 'string' ||
      !/^[a-f\d]{8}(-[a-f\d]{4}){3}-[a-f\d]{12}$/i.test(data.key) ||
      !('items' in data) || !Array.isArray(data.items) || data.items.length > maxProducts) return emptyBasket
  const items:CartItem[] = []
  const ids = new Set<number>()
  for (const line of data.items) {
    if (!validCartItem(line) || ids.has(line.id)) continue
    ids.add(line.id)
    items.push({id:line.id, quantity:line.quantity})
  }
  return items.length ? {items, key:data.key} : emptyBasket
}

export function parseFavorites(data:unknown): number[] {
  if (!Array.isArray(data) || data.length > maxProducts) return []
  return [...new Set(data.filter(validProductId))]
}

function serialize(value:Basket | number[]) {
  const count = Array.isArray(value) ? value.length : value.items.length
  return count ? JSON.stringify(value) : null
}

export function writeStored(key:string, value:Basket | number[], expected?:string | null) {
  try {
    // Ne prepisuj noviju izmenu iz drugog taba dok traje provera kataloga ili porudžbine.
    if (expected !== undefined && localStorage.getItem(key) !== expected) return true
    const raw = serialize(value)
    if (raw === null) localStorage.removeItem(key)
    else localStorage.setItem(key, raw)
    return true
  } catch { return false }
}

export function readStored<T extends Basket | number[]>(key:string, parse:(data:unknown)=>T) {
  let raw
  try { raw = localStorage.getItem(key) } catch { return undefined }
  let data:unknown
  // I najveća dozvoljena korpa zauzima manje od 32 KiB.
  if (raw && raw.length <= 32768) {
    try { data = JSON.parse(raw) } catch { /* Nečitljiv zapis se uklanja ispod. */ }
  }
  const value = parse(data)
  if (raw !== serialize(value)) writeStored(key, value, raw)
  return value
}

export function watchStored(key:string, restore:()=>void) {
  let active = true
  const sync = (event:StorageEvent) => {
    if (event.key === key || event.key === null) restore()
  }
  queueMicrotask(()=>{ if (active) restore() })
  window.addEventListener('storage', sync)
  return () => {
    active = false
    window.removeEventListener('storage', sync)
  }
}
