// Indian-format figures for ledger columns.
const cache = new Map<number, Intl.NumberFormat>()
function nf(decimals: number) {
  let f = cache.get(decimals)
  if (!f) {
    f = new Intl.NumberFormat('en-IN', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })
    cache.set(decimals, f)
  }
  return f
}
/** 1250000 -> "12,50,000" */
export function grp(n: number, decimals = 0): string {
  return nf(decimals).format(n)
}
/** 1250000 -> "₹12,50,000" */
export function inr(n: number, decimals = 0): string {
  return `${n < 0 ? '−' : ''}₹${nf(decimals).format(Math.abs(n))}`
}
/** 118000.5 -> ["1,18,000", "50"] : rupees and paise for a split ledger column */
export function split(n: number): [string, string] {
  const paise = Math.round(Math.abs(n) * 100)
  const r = Math.floor(paise / 100)
  const p = paise % 100
  return [(n < 0 ? '−' : '') + nf(0).format(r), String(p).padStart(2, '0')]
}
/** Trim a rate for display: 9 -> "9", 2.5 -> "2.5", 0.125 -> "0.125" */
export function pct(n: number): string {
  return String(Math.round(n * 1000) / 1000)
}

const ONES = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen']
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety']
function below100(n: number): string {
  if (n < 20) return ONES[n]
  const t = TENS[Math.floor(n / 10)]
  return n % 10 ? `${t}-${ONES[n % 10]}` : t
}
function below1000(n: number): string {
  const h = Math.floor(n / 100)
  const r = n % 100
  return [h ? `${ONES[h]} hundred` : '', r ? below100(r) : ''].filter(Boolean).join(' and ')
}
/** Whole number in words, Indian system: 11800000 -> "one crore eighteen lakh" */
export function words(n: number): string {
  n = Math.floor(Math.abs(n))
  if (n === 0) return 'zero'
  const crore = Math.floor(n / 1e7)
  const lakh = Math.floor((n % 1e7) / 1e5)
  const thousand = Math.floor((n % 1e5) / 1e3)
  const rest = n % 1e3
  const parts: string[] = []
  if (crore) parts.push(`${words(crore)} crore`)
  if (lakh) parts.push(`${below100(lakh)} lakh`)
  if (thousand) parts.push(`${below100(thousand)} thousand`)
  if (rest) parts.push(below1000(rest))
  return parts.join(' ')
}
/** 118000.5 -> "Rupees one lakh eighteen thousand and fifty paise only" */
export function rupeesInWords(amount: number): string {
  const paise = Math.round(Math.abs(amount) * 100)
  const r = Math.floor(paise / 100)
  const p = paise % 100
  const head = `Rupees ${words(r)}`
  return p ? `${head} and ${below100(p)} paise only` : `${head} only`
}
