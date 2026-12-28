import type { Photo } from '../catalog'
import type { Prices } from './pricing'

export type CartItem = { id: number, quantity: number }
export const maxProducts = 500
export const maxQuantity = 9999
export function validProductId(id:unknown): id is number {
  return typeof id === 'number' && Number.isSafeInteger(id) && id > 0 && id <= 2147483647
}
export function validCartItem(line:unknown): line is CartItem {
  return !!line && typeof line === 'object' && 'id' in line && validProductId(line.id) &&
    'quantity' in line && typeof line.quantity === 'number' && Number.isSafeInteger(line.quantity) &&
    line.quantity > 0 && line.quantity <= maxQuantity
}
export type QuotedLine = CartItem & Prices & {
  title: string, sku: string, slug: string, image: Photo, available: boolean
}
export type Quote = {
  lines: QuotedLine[], subtotal: number, shipping: number, total: number,
  testRate: boolean, version: string
}
export type Customer = { name: string, phone: string, email: string, street: string, postal: string, city: string, note: string }
export const freeAbove = 10000
export function validPhone(value:string) {
  return /^\+?[\d ()/-]+$/.test(value.trim()) && /^\d{8,15}$/.test(value.replace(/\D/g,''))
}
export const states = {
  received: 'Primljena', confirmed: 'Potvrđena', shipped: 'Poslata',
  delivered: 'Isporučena', cancelled: 'Otkazana', returned: 'Vraćena',
}
export type State = keyof typeof states
export const transitions: Record<State, State[]> = {
  received:['confirmed','cancelled'], confirmed:['shipped','cancelled'],
  shipped:['delivered','returned'], delivered:['returned'], cancelled:[], returned:[],
}
export const payments = {pending:'Čeka naplatu', paid:'Naplaćeno', refunded:'Vraćen novac'}
export type Payment = keyof typeof payments
export type Event = { at:string, actor:string, status:State, payment:Payment, tracking:string, change:string }
export type Preview = { to:string, subject:string, text:string, html?:string, delivery?:'preview'|'resend' }
