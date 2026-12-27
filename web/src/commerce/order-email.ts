import type { Customer, Preview, Quote } from './model'

export const shopInbox = 'ostricatradicije@gmail.com'
export const sender = 'Oštrica Tradicije <porudzbine@ostrica-tradicije.com>'

// Lokalna baza uvek radi bez isporuke, čak i sa postavljenim ključem.
export function mailEnabled() {
  if (process.env.OT_DEMO === '1' || process.env.ORDER_EMAIL_MODE !== 'resend') return false
  const db = new URL(process.env.DATABASE_URL!)
  return db.pathname !== '/ostrica_dev' && !['localhost','127.0.0.1','[::1]'].includes(db.hostname)
}

const escape = (s:string) => s.replaceAll('&','&amp;').replaceAll('<','&lt;')
  .replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'","&#39;")
const money = (n:number) => n.toLocaleString('sr-Latn-RS') + ' RSD'

export function orderEmails(reference:string,cart:Quote,customer:Customer):Preview[] {
  const live = mailEnabled()
  const origin = live ? 'https://ostrica-tradicije.com' : ''
  const admin = origin+'/admin/collections/orders?order='+encodeURIComponent(reference)
  const address = [customer.name, customer.phone, customer.email,
    customer.street+', '+customer.postal+' '+customer.city, customer.note && 'Napomena — '+customer.note].filter(Boolean)
  const shipping = (cart.shipping ? money(cart.shipping) : 'Besplatna')+(cart.testRate ? ' (probna tarifa)' : '')
  const total = money(cart.total)
  const items = cart.lines.map(line => {
    const src = line.image?.src
    const photo = src && /^\/api\/media\/file\/[^/\\]+$/.test(src) ?
      '<td width="62"><img alt="" width="52" style="display:block;border-radius:5px" src="'+escape(origin+src)+'"></td>' : ''
    const units = line.quantity+' × '+money(line.price)
    const amount = money(line.price*line.quantity)
    return {
      text:line.title+' ('+line.sku+') · '+units+' = '+amount,
      html:`<tr><td style="padding:14px 0;border-bottom:1px solid #ddd">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr>${photo}
        <td style="overflow-wrap:anywhere"><b>${escape(line.title)}</b><br>
        <span style="font-size:12px;color:#595c62">${line.sku ? escape(line.sku)+'<br>' : ''}${units.replace(' RSD','&nbsp;RSD')}</span></td>
        <td align="right" style="padding-left:8px;font-weight:bold;white-space:nowrap">${amount}</td></tr></table></td></tr>`,
    }
  })
  function message(shop:boolean):Preview {
    const title = shop ? 'Nova porudžbina' : 'Primili smo porudžbinu'
    const subject = title+' '+reference
    const intro = shop ? 'Proverite podatke i potvrdite porudžbinu u panelu.' :
      'Hvala na kupovini! Porudžbina je primljena i čeka potvrdu prodavca.'
    const closing = shop ? 'Otvori porudžbinu — '+admin :
      'Za pitanja o porudžbini odgovorite na ovaj imejl.'
    const text = [subject,intro,'',...items.map(i=>i.text),'','Dostava — '+shipping,
      'Ukupno pouzećem — '+total,'',...(shop ? ['Podaci za dostavu',...address,''] : []),closing,'Oštrica Tradicije'].join('\n')
    const html = `<!doctype html><html lang="sr-Latn"><head><meta charset="utf-8">
      <meta name="viewport" content="width=device-width,initial-scale=1"><title>${escape(subject)}</title></head>
      <body style="margin:0;background:#ececee;color:#191a1d;font:14px/1.55 Arial,sans-serif">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:580px;margin:auto;background:white">
      <tr><td style="background:#151619;border-top:4px solid #ff6731;color:white;padding:24px 6%">
        <div style="font-size:13px;line-height:1.4;letter-spacing:7px">OŠTRICA<br>TRADICIJE</div>
        <div style="color:#ff8856;font-weight:bold;letter-spacing:2px;margin-top:30px">${escape(reference)}</div>
        <h1 style="font-size:25px;line-height:1.2;margin:6px 0 0">${title}</h1></td></tr>
      <tr><td style="padding:22px 6%">${intro}
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:10px">
        ${items.map(i=>i.html).join('')}
        <tr><td style="padding:16px 0 10px">Kurirska dostava · ${shipping}</td></tr>
        <tr><td style="padding:14px;background:#f6f3ef">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
          <td style="font-weight:bold">Ukupno pouzećem</td>
          <td align="right" style="font-size:17px;font-weight:bold;white-space:nowrap;padding-left:8px">${total}</td>
          </tr></table></td></tr></table>
        ${shop ? `<h2 style="font-size:17px;margin:24px 0 6px">Podaci za dostavu</h2>
        <div style="overflow-wrap:anywhere">${address.map(escape).join('<br>')}</div>
        <a href="${escape(admin)}" style="display:inline-block;border-radius:5px;padding:12px 20px;background:#ff7138;color:#171719;text-decoration:none;font-weight:bold;margin-top:20px">Otvori porudžbinu</a>` :
        '<p style="margin:22px 0 0;color:#575a60">'+closing+'</p>'}
      </td></tr></table></body></html>`
    return {to:shop ? shopInbox : customer.email,subject,text,html,delivery:live ? 'resend' : 'preview'}
  }
  return customer.email ? [message(true),message(false)] : [message(true)]
}
