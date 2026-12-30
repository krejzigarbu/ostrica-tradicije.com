export const storeName = 'Oštrica Tradicije'
export const domain = 'ostrica-tradicije.com'
export const homeTitle = 'Prodaja noževa u Srbiji'
export const catalogDescription = 'Pregledaj ponudu Oštrice Tradicije po kategoriji, ceni i dostupnosti.'
export const homeDescription = 'Pogledaj ponudu noževa u prodavnici Oštrica Tradicije. Uporedi modele, cene i dostupnost. Dostava u Srbiji uz plaćanje pouzećem.'

export function slugify(value: string) {
  return value.toLowerCase().replaceAll('đ','dj').normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')
}

type Entry = {
  title: string
  description?: string | null
  seoTitle?: string | null
  seoDescription?: string | null
}

function clean(text?: string | null) {
  return text?.trim().replace(/\s+/g, ' ') || ''
}

// Jedan izvor za pregled u panelu i metapodatke na sajtu.
export function snippet(item: Entry) {
  const title = clean(item.seoTitle) || clean(item.title)
  const fullTitle = /oštrica tradicije/i.test(title) ? title : [title, storeName].filter(Boolean).join(' | ')
  const text = clean(item.description)
  const description = clean(item.seoDescription) || (text.length <= 160 ? text :
    (text.slice(0,157).replace(/\s+\S*$/, '') || text.slice(0,157)).trimEnd() + '…')
  return { title: fullTitle, description }
}

export function canIndex(host: string | null, site: string | undefined, enabled?: string, demo?: string) {
  return enabled === '1' && demo !== '1' && host === domain && site?.replace(/\/$/, '') === 'https://' + domain
}
