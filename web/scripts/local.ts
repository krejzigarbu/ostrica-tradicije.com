import config from '../src/payload.config'
import { getPayload } from 'payload'

export async function localPayload() {
  const url = new URL(process.env.DATABASE_URL || '')
  if (url.hostname !== '127.0.0.1' || url.pathname !== '/ostrica_dev' || url.port !== '55432') {
    throw Error('Probni podaci su namenjeni isključivo lokalnoj bazi ostrica_dev.')
  }
  return getPayload({ config })
}
