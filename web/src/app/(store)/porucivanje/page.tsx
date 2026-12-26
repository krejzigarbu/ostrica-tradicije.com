import { Checkout } from '@/components/Checkout'
import { mailEnabled } from '@/commerce/order-email'

export const metadata = {title:'Poručivanje',robots:{index:false,follow:false}}

export default function OrderPage() {
  return <Checkout emailEnabled={mailEnabled()}/>
}
