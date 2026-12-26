import type { Metadata } from 'next'
import { categories, contact } from '@/catalog'
import { Frame } from '@/components/Store'
import './store.css'
import './checkout.css'
import './header.css'
import './footer.css'

export const dynamic='force-dynamic'
export const metadata:Metadata={
  title:{default:'Oštrica Tradicije',template:'%s | Oštrica Tradicije'},
  robots:{index:false,follow:false},
}
export default async function Layout({children}:{children:React.ReactNode}){
 const [groups, {email,instagram,facebook}]=await Promise.all([categories(), contact()])
 return <html lang="sr-Latn" data-scroll-behavior="smooth"><body>
   <Frame groups={groups} contacts={{email,instagram,facebook}} year={new Date().getFullYear()}>{children}</Frame>
 </body></html>
}
