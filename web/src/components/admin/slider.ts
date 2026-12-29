import { sql, type PostgresAdapter } from '@payloadcms/db-postgres'
import type { Payload } from 'payload'
import type { User } from '@/payload-types'
import { editOptions, updateSetting } from './product-changes'

// Isti javni pristup i redosled kao u featured(). U izbor ne ulaze nacrti i sakriveni modeli.
const publicProducts = {collection:'products', overrideAccess:false, draft:false, pagination:false,
  sort:['featureRank','title','id'], where:{_status:{equals:'published'}}} as const

export async function sliderChoices(db:Payload) {
  const {docs} = await db.find({...publicProducts, sort:[...publicProducts.sort], depth:1,
    select:{title:true,sku:true,image:true,featureRank:true,available:true}})
  return docs.map(({id,title,sku,image,featureRank,available}) => ({
    id,title,sku,featureRank,available,
    photo:typeof image === 'object' && image
      ? {id:image.id,url:image.url,alt:image.alt,width:image.width,height:image.height}
      : undefined,
  }))
}
export type Choice = Awaited<ReturnType<typeof sliderChoices>>[number]

export async function saveSlider(db:Payload,user:User,previous:number[],selection:number[]) {
  if (user.collection !== 'users' || !Array.isArray(previous) || !Array.isArray(selection) ||
      selection.length > 3 || new Set(selection).size !== selection.length ||
      !selection.every(id=>Number.isSafeInteger(id) && id>0)) return {error:'Izaberi do tri različita noža.'}

  const tx = await db.db.beginTransaction()
  if (!tx) throw Error('Nedostaje transakcija.')
  try {
    const session = db.db.sessions?.[tx] as PostgresAdapter['sessions'][string] | undefined
    if (!session) throw Error('Nedostaje veza sa bazom.')
    // Dva administratora mogu istovremeno da popune i potpuno prazan slajder.
    await session.db.execute(sql`SELECT pg_advisory_xact_lock(hashtext('ot-home-slider'))`)
    const ids = selection.length ? selection : [0]
    await session.db.execute(sql`SELECT id FROM products WHERE feature_rank > 0 OR id IN
      (${sql.join(ids.map(id=>sql`${id}`),sql`,`)}) ORDER BY id FOR UPDATE`)
    const opts = editOptions(user,tx)
    const {docs} = await db.find({...publicProducts,sort:[...publicProducts.sort],req:opts.req,depth:0,
      where:{and:[publicProducts.where,{or:[{featureRank:{greater_than:0}},{id:{in:ids}}]}]},
      select:{featureRank:true}})
    const ranked = docs.filter(p=>Number(p.featureRank)>0).map(p=>p.id)
    if (ranked.length !== previous.length || ranked.some((id,i)=>id!==previous[i]) ||
        selection.some(id=>!docs.some(p=>p.id===id))) {
      await db.db.rollbackTransaction(tx)
      return {error:'Izbor ili vidljivost proizvoda su promenjeni. Osveži stranicu i proveri redosled.'}
    }
    for (const product of docs) {
      const featureRank = selection.indexOf(product.id)+1 || null
      if (product.featureRank === featureRank) continue
      const latest = await db.findByID({...opts,id:product.id,draft:true})
      await updateSetting(db,opts,latest,{featureRank})
    }
    await db.db.commitTransaction(tx)
    return {error:null}
  } catch (error) {
    await db.db.rollbackTransaction(tx)
    throw error
  }
}
