import { createHmac } from 'node:crypto'

/** Check a delivery's `x-bramble-signature` header: `t=<unix seconds>,v1=<hex hmac of "t.body">`. */
export function verifyWebhook(rawBody, header, secret) {
  const { t, v1 } = Object.fromEntries(String(header).split(',').map((p) => p.split('=')))
  const want = createHmac('sha256', secret).update(`${t}.${rawBody}`).digest('hex')
  return v1 === want
}
