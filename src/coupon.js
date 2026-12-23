const COUPON = /^([A-Z0-9]+-?)+:(\d{1,2})$/

/** "SUMMER-24:15" → { code: "SUMMER-24", percent: 15 }. Null when it isn't a coupon. */
export function parseCoupon(input) {
  if (!COUPON.test(input)) return null
  const at = input.lastIndexOf(':')
  return { code: input.slice(0, at), percent: Number(input.slice(at + 1)) }
}
