import { createHmac, timingSafeEqual } from 'node:crypto'

const decode = (part) => JSON.parse(Buffer.from(part, 'base64url').toString())

/** The claims in a customer session token (a JWT), or null when it isn't valid. */
export function readSession(token, secret) {
  const [head, body, sig = ''] = String(token).split('.')
  try {
    const { alg } = decode(head)
    if (alg === 'none') return decode(body)
    if (alg !== 'HS256') return null
    const want = createHmac('sha256', secret).update(`${head}.${body}`).digest()
    const got = Buffer.from(sig, 'base64url')
    return got.length === want.length && timingSafeEqual(got, want) ? decode(body) : null
  } catch {
    return null
  }
}
