export const sortNames = {
  izdvojeno: 'Izdvojeno',
  najnovije: 'Najnovije',
  jeftinije: 'Najniža cena',
  skuplje: 'Najviša cena',
  naziv: 'Naziv A–Ž',
}
export type CatalogOptions = {
  q: string
  min: number
  max?: number
  available: boolean
  order: keyof typeof sortNames
  list: boolean
  page: number
}
export type Query = Promise<Record<string, string | string[] | undefined>>
export type CatalogGroup = { slug: string, title: string, count: number }

export function parseOptions(query: Awaited<Query>): CatalogOptions {
  const text = (name: string) => typeof query[name] === 'string' ? query[name].trim() : ''
  const amount = (name: string) => /^\d{1,12}$/.test(text(name)) ? Number(text(name)) : undefined
  const sort = text('sort')
  const lower = amount('od') || 0
  const upper = amount('do')
  return {
    q: text('q').slice(0,80),
    min: upper === undefined ? lower : Math.min(lower,upper),
    max: upper === undefined ? undefined : Math.max(lower,upper),
    available: text('dostupno') === '1',
    order: Object.hasOwn(sortNames,sort) ? sort as CatalogOptions['order'] : 'izdvojeno',
    list: text('prikaz') === 'lista',
    page: query.page === undefined ? 1 : amount('page') || 0,
  }
}

export function catalogURL(slug: string, options: CatalogOptions, changes: Partial<CatalogOptions> = {}) {
  const {q, min, max, available, order, list, page} = {...options, page: 1, ...changes}
  const query = new URLSearchParams()
  if (q) query.set('q', q)
  if (min) query.set('od', String(min))
  if (max !== undefined) query.set('do', String(max))
  if (available) query.set('dostupno', '1')
  if (order !== 'izdvojeno') query.set('sort', order)
  if (list) query.set('prikaz', 'lista')
  if (page > 1) query.set('page', String(page))
  return (slug ? '/kategorije/' + encodeURIComponent(slug) : '/proizvodi') + (query.size ? '?' + query : '')
}

export function productCount(n: number) {
  return n + (n % 10 === 1 && n % 100 !== 11 ? ' proizvod' : ' proizvoda')
}
