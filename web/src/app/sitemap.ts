import type { MetadataRoute } from 'next'
import { categories, directory } from '@/catalog'
import { absolute } from '@/site'

export const dynamic = 'force-dynamic'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [groups, {models, posts}] = await Promise.all([categories(), directory()])
  return [
    '/', '/proizvodi', '/blog', '/o-nama', '/kontakt', '/cesta-pitanja',
    '/dostava-i-placanje', '/reklamacije-i-povracaj', '/uslovi-kupovine', '/politika-privatnosti',
    ...groups.map(c => '/kategorije/' + c.slug),
    ...models.map(p => p.href),
    ...posts.map(p => p.href),
  ].map(path => ({url: absolute(path)}))
}
