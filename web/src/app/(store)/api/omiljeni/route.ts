import { favoriteProducts } from '@/catalog'
import { maxProducts, validProductId } from '@/commerce/model'

export async function POST(request:Request) {
  const ids:unknown = await request.json().catch(()=>null)
  if (!Array.isArray(ids) || !ids.length || ids.length > maxProducts || !ids.every(validProductId)) {
    return Response.json({error:'Proveri spisak proizvoda.'},{status:400})
  }
  return Response.json(await favoriteProducts(ids), {headers:{'Cache-Control':'no-store'}})
}
