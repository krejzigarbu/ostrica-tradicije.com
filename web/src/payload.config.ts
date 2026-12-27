import { postgresAdapter } from '@payloadcms/db-postgres'
import { vercelBlobStorage } from '@payloadcms/storage-vercel-blob'
import { rsLatin } from '@payloadcms/translations/languages/rsLatin'
import { config as loadEnv } from 'dotenv'
import path from 'node:path'
import { buildConfig } from 'payload'
import sharp from 'sharp'
import { Users, Media, Categories, Products, Posts } from './collections/catalog'
import { Orders } from './collections/orders'
import { About } from './collections/about'
import { Contact } from './collections/contact'
import { Delivery } from './collections/delivery'
import { Policies } from './collections/policies'
import { Faq } from './collections/faq'

if (process.env.LOCALAPPDATA && !process.env.DATABASE_URL && !process.env.PAYLOAD_SECRET) {
  loadEnv({path: path.join(process.env.LOCALAPPDATA, 'OstricaTradicije', 'development.env')})
}
const { DATABASE_URL, PAYLOAD_SECRET } = process.env
if (!DATABASE_URL || !PAYLOAD_SECRET) throw new Error('Podesite DATABASE_URL i PAYLOAD_SECRET.')
const src = path.resolve(process.cwd(), 'src')

export default buildConfig({
  secret: PAYLOAD_SECRET,
  telemetry: false,
  graphQL: { disable: true },
  sharp,
  admin: {
    theme: 'dark',
    user: 'users',
    importMap: { baseDir: src },
    meta: { titleSuffix: ' · Oštrica Tradicije' },
    components: {
      graphics: { Logo: '/components/Brand#Logo', Icon: '/components/Brand#Icon' },
    },
  },
  i18n: { supportedLanguages: { 'rs-latin': rsLatin }, fallbackLanguage: 'rs-latin' },
  db: postgresAdapter({
    pool: { connectionString: DATABASE_URL, max: 6 },
    push: false,
    migrationDir: path.join(src,'migrations'),
  }),
  collections: [Products, Categories, Orders, Media, Posts, Users],
  plugins: [
    vercelBlobStorage({
      collections: { media: true },
      token: process.env.BLOB_READ_WRITE_TOKEN,
      alwaysInsertFields: true,
    }),
  ],
  globals: [About, Contact, Delivery, Policies, Faq],
  typescript: { outputFile: path.join(src, 'payload-types.ts') },
})
