# bramble-sdk

The JavaScript client for **Bramble Market**: catalogue, carts, coupons, receipts and webhooks.

> **This is a demo, and it is intentionally vulnerable.** Bramble Market is a fictional shop run by
> [Ravn](https://ravnsecurity.io) to demonstrate vulnerability triage. Don't use this code in anything real. It isn't
> published to npm, and the security reports filed here are part of the demo.

```js
import { BrambleClient } from './src/index.js'

const bramble = new BrambleClient({ apiKey: process.env.BRAMBLE_API_KEY })
const product = await bramble.product('apple-juice')
```

| Module | What it does |
| --- | --- |
| `client.js` | Authenticated requests, redirects, response cache |
| `cart.js` | Cart merging and totals |
| `coupon.js` | Coupon code parsing |
| `receipt.js` | HTML receipts and CSV order export |
| `session.js` | Reads and checks customer session tokens |
| `webhook.js` | Verifies webhook deliveries |

Needs Node 24. No dependencies. `npm test` runs the tests.

The hosted shop is [RavnDemo/bramble](https://github.com/RavnDemo/bramble) and has its own, separate program.
To report a vulnerability here, see [SECURITY.md](SECURITY.md).
