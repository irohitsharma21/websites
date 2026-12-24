// Indian-format money. All prices on every site are in rupees.
const plain = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 })

/** 1250000 -> "₹12,50,000" */
export function formatINR(amount: number, opts: { decimals?: number } = {}): string {
  const d = opts.decimals ?? 0
  const f = d === 0 ? plain : new Intl.NumberFormat('en-IN', { minimumFractionDigits: d, maximumFractionDigits: d })
  const sign = amount < 0 ? '−' : ''
  return `${sign}₹${f.format(Math.abs(amount))}`
}

/** 12500000 -> "₹1.25 Cr", 450000 -> "₹4.5 L", 12500 -> "₹12,500" */
export function shortINR(amount: number): string {
  const a = Math.abs(amount)
  const sign = amount < 0 ? '−' : ''
  const trim = (n: number) => n.toFixed(2).replace(/\.?0+$/, '')
  if (a >= 1e7) return `${sign}₹${trim(a / 1e7)} Cr`
  if (a >= 1e5) return `${sign}₹${trim(a / 1e5)} L`
  return `${sign}₹${plain.format(a)}`
}

/** Plain Indian grouping without the symbol: 1250000 -> "12,50,000" */
export function groupIN(n: number, decimals = 0): string {
  return new Intl.NumberFormat('en-IN', { minimumFractionDigits: decimals, maximumFractionDigits: decimals }).format(n)
}
