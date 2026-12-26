import type { Category, Media, Product } from '@/payload-types'

export type Photo = Pick<Media, 'id' | 'url' | 'alt'>
export type Entry = Product | Category
export type Shelf = {
  categories: Category[]
  photos: Map<number, Photo>
  addPhoto: (photo: Photo) => void
  addCategory: (category: Category) => void
}
export function idOf(ref: number | { id: number }) {
  return typeof ref === 'number' ? ref : ref?.id
}
export const idsOf = (product: Product) => (product.categories || []).map(idOf)
export const published = (item: Entry) => item._status === 'published'
export const normalize = (value: string) => value.toLowerCase().replaceAll('đ','dj')
  .normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim()
export const message = (error: unknown) => error instanceof Error ? error.message : 'Čuvanje nije uspelo.'
export const toggle = (ids: number[], id: number) => ids.includes(id) ? ids.filter(n => n !== id) : [...ids, id]

export async function save<T extends Entry | Photo>(
  collection: 'products' | 'categories' | 'media', id: number | undefined,
  data: FormData | Record<string, unknown>, draft = false,
): Promise<T> {
  const upload = data instanceof FormData
  const response = await fetch('/api/' + collection + (id ? '/' + id : '') + '?depth=0' + (draft ? '&draft=true' : ''), {
    method: id ? 'PATCH' : 'POST',
    headers: upload ? undefined : { 'Content-Type': 'application/json' },
    body: upload ? data : JSON.stringify({ ...data, _status: draft ? 'draft' : 'published' }),
  })
  const result = await response.json().catch(() => null)
  if (!response.ok || !result?.doc) {
    if ([401,403].includes(response.status)) throw Error('Prijavi se ponovo u drugoj kartici, pa pokušaj da sačuvaš.')
    const issue = result?.errors?.[0]
    const field = issue?.data?.errors?.[0]
    if (field?.path === 'slug' || field?.path === 'sku') throw Error('Proveri da li su URL oznaka i šifra jedinstvene u dodatnim podešavanjima.')
    throw Error(field?.message || issue?.message || 'Čuvanje nije uspelo. Proveri unete podatke.')
  }
  return result.doc
}
