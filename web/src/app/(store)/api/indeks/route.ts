import { directory } from '@/catalog'

export async function GET() {
  return Response.json(await directory(), { headers: { 'Cache-Control': 'no-store' } })
}
