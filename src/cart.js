/** Merge a saved cart (parsed JSON) into the current one. Nested options are merged key by key. */
export function mergeCart(target, source) {
  for (const key of Object.keys(source)) {
    const value = source[key]
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      target[key] ??= {}
      mergeCart(target[key], value)
    } else {
      target[key] = value
    }
  }
  return target
}

/** Total in cents. */
export function cartTotal(items) {
  return items.reduce((sum, { priceCents, quantity }) => sum + priceCents * quantity, 0)
}
