import { Listing, listingMetadata } from '@/components/Listing'
import type { Query } from '@/catalog-options'
export function generateMetadata({searchParams}:{searchParams:Query}){
 return listingMetadata(searchParams)
}
export default function Products({searchParams}:{searchParams:Query}){
 return <Listing searchParams={searchParams}/>
}
