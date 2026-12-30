import type { Metadata } from 'next'
import { indexingEnabled, origin } from '@/site'
import { categories, contact } from '@/catalog'
import { Frame } from '@/components/Store'
import './store.css'
import './checkout.css'
import './header.css'
import './footer.css'

export const dynamic='force-dynamic'
export async function generateMetadata(): Promise<Metadata> {
  const index = await indexingEnabled()
  return {
    metadataBase:origin,
    title:{default:'Oštrica Tradicije',template:'%s | Oštrica Tradicije'},
    robots:{index,follow:index},
  }
}
export default async function Layout({children}:{children:React.ReactNode}){
 const [groups, {email,instagram,facebook}]=await Promise.all([categories(), contact()])
 return <html lang="sr-Latn" data-scroll-behavior="smooth"><body>
   {process.env.OT_DEMO === '1' && <aside className="demo-notice">
     Probna prodavnica · Porudžbine se ne isporučuju. Koristi samo izmišljene podatke.
   </aside>}
   <Frame groups={groups} contacts={{email,instagram,facebook}} year={new Date().getFullYear()}>{children}</Frame>
 </body></html>
}
