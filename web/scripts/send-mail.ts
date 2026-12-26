import { getPayload } from 'payload'
import config from '../src/payload.config'
import { deliverMail } from '../src/commerce/mail-queue'
import { mailEnabled } from '../src/commerce/order-email'

if (!mailEnabled()) {
  console.log('Slanje je isključeno.')
} else {
  const payload = await getPayload({config})
  try {
    console.log('Obrađeno poruka:',await deliverMail(payload))
  } finally {
    await payload.destroy()
  }
}
process.exit(0)
