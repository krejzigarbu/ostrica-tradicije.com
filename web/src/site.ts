import { headers } from 'next/headers'
import { canIndex } from './seo'

export const origin = new URL(process.env.SITE_URL || 'http://127.0.0.1:3100')
export const absolute = (path: string) => new URL(path, origin).href

export async function indexingEnabled() {
  return canIndex((await headers()).get('host'), process.env.SITE_URL, process.env.OT_INDEXING, process.env.OT_DEMO)
}
