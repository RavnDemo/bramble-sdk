import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createHmac } from 'node:crypto'
import { BrambleClient, mergeCart, cartTotal, parseCoupon, receiptHtml, ordersCsv, readSession, verifyWebhook } from '../src/index.js'

test('client sends the API key and returns JSON', async () => {
  let seen
  const fetch = async (url, init) => { seen = { url, init }; return Response.json({ id: 'apple-juice' }) }
  const c = new BrambleClient({ apiKey: 'k', fetch })
  assert.deepEqual(await c.product('apple-juice'), { id: 'apple-juice' })
  assert.equal(seen.url, 'https://bramble.example/api/products/apple-juice')
  assert.equal(seen.init.headers.authorization, 'Bearer k')
})

test('carts merge and total', () => {
  assert.deepEqual(mergeCart({ gift: { wrap: true } }, { gift: { note: 'hi' } }), { gift: { wrap: true, note: 'hi' } })
  assert.equal(cartTotal([{ priceCents: 199, quantity: 2 }, { priceCents: 50, quantity: 1 }]), 448)
})

test('coupons parse', () => {
  assert.deepEqual(parseCoupon('SUMMER-24:15'), { code: 'SUMMER-24', percent: 15 })
  assert.equal(parseCoupon('nope'), null)
})

test('receipts and exports render', () => {
  assert.match(receiptHtml({ id: 1, customerName: 'Jim', items: [{ name: 'Juice', quantity: 1, priceCents: 199 }] }), /\$1\.99/)
  assert.equal(ordersCsv([{ id: 1, customerName: 'Jim', note: 'a "b"' }]), 'id,customer,note\n"1","Jim","a ""b"""')
})

test('sessions and webhooks check signatures', () => {
  const b64 = (v) => Buffer.from(JSON.stringify(v)).toString('base64url')
  const signed = `${b64({ alg: 'HS256' })}.${b64({ sub: 'jim' })}`
  const sig = createHmac('sha256', 's').update(signed).digest('base64url')
  assert.deepEqual(readSession(`${signed}.${sig}`, 's'), { sub: 'jim' })
  assert.equal(readSession(`${signed}.${sig}`, 'other'), null)
  const v1 = createHmac('sha256', 's').update('1.{}').digest('hex')
  assert.equal(verifyWebhook('{}', `t=1,v1=${v1}`, 's'), true)
  assert.equal(verifyWebhook('{"x":1}', `t=1,v1=${v1}`, 's'), false)
})
