import { Listing, listingMetadata } from '@/components/Listing'
import type { Query } from '@/catalog-options'
type Props={params:Promise<{slug:string}>;searchParams:Query}
export async function generateMetadata({params,searchParams}:Props){
 return listingMetadata(searchParams,(await params).slug)
}
export default async function Category({params,searchParams}:Props){
 return <Listing slug={(await params).slug} searchParams={searchParams}/>
}
