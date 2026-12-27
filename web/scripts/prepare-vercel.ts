import { existsSync } from 'node:fs'
import { getPayload } from 'payload'
import { seedCatalog } from './seed-catalog'

// Samo za prvo pokretanje probne prodavnice. Ukloniti privremenu
// promenljivu posle provere. Redovni buildovi ne menjaju bazu.
const password = process.env.OT_INITIAL_PASSWORD
if (!password) process.exit(0)

const direct = process.env.DATABASE_URL_UNPOOLED
const pooled = process.env.DATABASE_URL
if (process.env.VERCEL_ENV !== 'production' || process.env.OT_DEMO !== '1' ||
    process.env.ORDER_EMAIL_MODE !== 'preview' || !process.env.BLOB_READ_WRITE_TOKEN ||
    !process.env.PAYLOAD_SECRET || password.length < 24 || !direct || !pooled ||
    !new URL(direct).hostname.endsWith('.neon.tech') ||
    new URL(pooled).hostname.replace('-pooler.', '.') !== new URL(direct).hostname ||
    new URL(direct).pathname !== new URL(pooled).pathname) {
  throw Error('Proveri podešavanja za prvo pokretanje test baze na Vercelu.')
}
if (!existsSync('../docs/dizajn/assets/greben-demo.png')) {
  throw Error('Nedostaju probne slike iz docs/dizajn/assets.')
}

// Direktna konekcija važi samo u procesu za migracije i probni unos.
process.env.DATABASE_URL = direct
const { default: config } = await import('../src/payload.config')
const payload = await getPayload({ config })
try {
  await payload.db.migrate()
  const email = 'admin@ostrica.test'
  const users = await payload.find({collection:'users',limit:1,depth:0})
  if (!users.totalDocs) {
    await payload.create({collection:'users',data:{email,password}})
  } else if (users.totalDocs !== 1 || users.docs[0]?.email !== email) {
    throw Error('Baza već ima druge administratore. Probni unos je zaustavljen.')
  }
  await seedCatalog(payload)
  for (const collection of ['categories','products','posts','media'] as const) {
    const {totalDocs} = await payload.count({collection})
    console.log(collection, totalDocs)
  }
} finally {
  await payload.destroy()
}
process.exit(0)
