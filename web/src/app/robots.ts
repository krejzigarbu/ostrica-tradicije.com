import type { MetadataRoute } from 'next'
import { absolute, indexingEnabled } from '@/site'

export const dynamic = 'force-dynamic'

export default async function robots(): Promise<MetadataRoute.Robots> {
  // Dozvoli čitanje noindex oznake i fotografija na probnim adresama.
  return {
    rules: { userAgent: '*', allow: ['/', '/api/media/file/'], disallow: ['/admin', '/api/'] },
    sitemap: await indexingEnabled() ? absolute('/sitemap.xml') : undefined,
  }
}
