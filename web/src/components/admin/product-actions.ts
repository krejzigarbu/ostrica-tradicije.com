'use server'

import { headers } from 'next/headers'
import { getPayload } from 'payload'
import config from '@payload-config'
import { applyChanges, type Change, type Target } from './product-changes'
import { saveSlider } from './slider'

export async function publishSlider(previous:number[], selection:number[]) {
  const db = await getPayload({config})
  const {user} = await db.auth({headers:await headers()})
  if (user?.collection !== 'users') return {error:'Prijavi se ponovo, pa osveži stranicu.'}
  try {
    return await saveSlider(db,user,previous,selection)
  } catch {
    return {error:'Objava nije potvrđena. Osveži stranicu i proveri izbor.'}
  }
}

export async function changeProducts(action: Change, targets: Target[]): ReturnType<typeof applyChanges> {
  const db = await getPayload({config})
  const { user } = await db.auth({ headers: await headers() })
  if (user?.collection !== 'users') return {error:'Prijavi se ponovo, pa osveži stranicu.'}
  try {
    return await applyChanges(db,user,action,targets)
  } catch {
    return {error:'Izmena nije potvrđena. Osveži stranicu i proveri stanje pre novog pokušaja.'}
  }
}
