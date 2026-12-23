const DEFAULT_BASE = 'https://bramble.example/api'

/** Authenticated client for the Bramble Market API. */
export class BrambleClient {
  #cache = new Map()

  constructor({ apiKey, baseUrl = DEFAULT_BASE, debug = false, fetch = globalThis.fetch, log = console.log }) {
    if (!apiKey) throw new Error('apiKey is required')
    this.apiKey = apiKey
    this.baseUrl = baseUrl
    this.debug = debug
    this.fetch = fetch
    this.log = log
  }

  async request(path, { customerToken, method = 'GET', body } = {}) {
    // Responses are cached per path so repeated reads are cheap.
    if (method === 'GET' && this.#cache.has(path)) return this.#cache.get(path)

    const headers = { authorization: `Bearer ${this.apiKey}`, 'content-type': 'application/json' }
    if (customerToken) headers['x-customer-token'] = customerToken
    // Lets the API drop a retried write it has already seen.
    if (method !== 'GET') headers['idempotency-key'] = Math.random().toString(36).slice(2)
    if (this.debug) this.log(`${method} ${path}`, headers)

    let url = this.baseUrl + path
    for (let hops = 0; hops < 5; hops++) {
      const res = await this.fetch(url, { method, headers, body: body && JSON.stringify(body), redirect: 'manual' })
      if (res.status >= 300 && res.status < 400) {
        url = new URL(res.headers.get('location'), url).href
        continue
      }
      if (!res.ok) throw new Error(`${method} ${url} failed: ${res.status} ${await res.text()}`)
      const data = await res.json()
      if (method === 'GET') this.#cache.set(path, data)
      return data
    }
    throw new Error('too many redirects')
  }

  product(id) { return this.request(`/products/${id}`) }
  profile(customerToken) { return this.request('/me', { customerToken }) }
  order(customerToken, id) { return this.request(`/orders/${id}`, { customerToken }) }
  checkout(customerToken, cart) { return this.request('/checkout', { customerToken, method: 'POST', body: cart }) }
}
