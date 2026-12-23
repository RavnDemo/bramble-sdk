const money = (cents) => `$${(cents / 100).toFixed(2)}`

/** A receipt to show in the browser or email. */
export function receiptHtml({ id, customerName, items }) {
  const rows = items.map((i) => `<tr><td>${i.name}</td><td>${i.quantity}</td><td>${money(i.priceCents)}</td></tr>`)
  return `<h1>Order ${id}</h1><p>Thanks, ${customerName}!</p><table>${rows.join('')}</table>`
}

/** Orders as CSV, for opening in a spreadsheet. */
export function ordersCsv(orders) {
  const cell = (v) => `"${String(v).replaceAll('"', '""')}"`
  return ['id,customer,note', ...orders.map((o) => [o.id, o.customerName, o.note ?? ''].map(cell).join(','))].join('\n')
}
