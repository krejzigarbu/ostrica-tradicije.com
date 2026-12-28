import { sql, type PostgresAdapter } from '@payloadcms/db-postgres'
import type { Payload } from 'payload'
import type { Product, User } from '@/payload-types'

export type Change = 'enable' | 'disable' | 'show' | 'hide' | 'delete'
export type Target = Pick<Product, 'id' | 'updatedAt'>
type Result = {docs:Product[],error?:never} | {error:string,docs?:never}

export function editOptions(user:User, transactionID:string | number) {
  return {collection:'products',user,overrideAccess:false,overrideLock:false,depth:0,req:{transactionID}} as const
}

// Promeni podešavanje u obe verzije bez objavljivanja sadržaja novijeg nacrta.
export async function updateSetting(db:Payload, opts:ReturnType<typeof editOptions>, product:Product,
  flags:Partial<Pick<Product,'available'|'hiddenFromStore'|'featureRank'>>) {
  const {id} = product
  const draft = product._status !== 'published'
  const live = draft && await db.findByID({...opts,id,draft:false})
  if (live && live._status === 'published') {
    await db.update({...opts,id,data:{...live,...flags,_status:'published'}})
  }
  return db.update({...opts,id,draft,data:{
    ...(live && live._status === 'published' ? product : {sku:product.sku,slug:product.slug}),
    ...flags,_status:draft ? 'draft' : 'published',
  }})
}

export async function applyChanges(db:Payload,user:User,action:Change,targets:Target[]):Promise<Result> {
  if (user.collection !== 'users' || !['enable','disable','show','hide','delete'].includes(action) ||
      !Array.isArray(targets) || !targets.length || targets.length > 10 ||
      !targets.every(t => Number.isSafeInteger(t?.id) && t.id > 0 && typeof t.updatedAt === 'string') ||
      new Set(targets.map(t => t.id)).size !== targets.length) return {error:'Proveri izbor proizvoda.'}

  const tx = await db.db.beginTransaction()
  if (!tx) throw Error('Nedostaje transakcija.')
  try {
    const session = db.db.sessions?.[tx] as PostgresAdapter['sessions'][string] | undefined
    if (!session) throw Error('Nedostaje veza sa bazom.')
    const ids = targets.map(t => t.id)
    await session.db.execute(sql`SELECT id FROM products WHERE id IN (${sql.join(ids.map(id=>sql`${id}`),sql`,`)}) ORDER BY id FOR UPDATE`)
    const opts = editOptions(user,tx)
    const {docs} = await db.find({...opts,draft:true,pagination:false,where:{id:{in:ids}}})
    if (targets.some(t => !docs.some(p=>p.id === t.id && p.updatedAt === t.updatedAt))) {
      await db.db.rollbackTransaction(tx)
      return {error:'Proizvod je u međuvremenu izmenjen ili obrisan. Osveži stranicu.'}
    }
    const changed:Product[] = []
    for (const product of docs) {
      const {id} = product
      if (action === 'delete') {
        await db.delete({...opts,id})
        continue
      }
      const flags = action === 'enable' || action === 'disable'
        ? {available:action === 'enable'} : {hiddenFromStore:action === 'hide'}
      changed.push(await updateSetting(db,opts,product,flags))
    }
    await db.db.commitTransaction(tx)
    return {docs:changed}
  } catch (e) {
    await db.db.rollbackTransaction(tx)
    throw e
  }
}
