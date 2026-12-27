import { randomBytes } from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { localPayload } from './local'
import { seedCatalog } from './seed-catalog'

const payload = await localPayload()
const file = path.join(process.env.LOCALAPPDATA!, 'OstricaTradicije','admin-local.txt')

async function admin() {
  if ((await payload.count({collection:'users'})).totalDocs) return
  const email='admin@ostrica.test'
  const password=randomBytes(21).toString('base64url')
  fs.writeFileSync(file, 'http://127.0.0.1:3100/admin\r\n'+email+'\r\n'+password+'\r\n', {flag:'wx',mode:0o600})
  try {
    await payload.create({collection:'users', data:{email,password}})
  } catch (error) {
    fs.unlinkSync(file)
    throw error
  }
}

try {
  await admin()
  await seedCatalog(payload)
} finally {
  await payload.destroy()
}
// Payload leaves background timers open after closing its database pool.
process.exit(0)
