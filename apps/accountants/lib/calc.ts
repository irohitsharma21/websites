// Calculator arithmetic. Pure functions, no formatting, no React.

export type GstMode = 'add' | 'remove'
export type GstSupply = 'intra' | 'inter'
export interface GstResult {
  taxable: number
  cgst: number
  sgst: number
  igst: number
  tax: number
  total: number
}

/**
 * GST on an amount. Works in paise so the voucher always foots.
 * add:    amount is the taxable value; tax is added on top.
 * remove: amount is the invoice total, tax included; tax is taken out.
 * Each tax head is rounded to the paisa on its own (as on an invoice); the other figure is the balance.
 */
export function gst(amount: number, ratePct: number, mode: GstMode, supply: GstSupply): GstResult {
  const paise = Math.round(amount * 100)
  const rate = Math.round(ratePct * 1000) // thousandths of a per cent, so 0.125% is exact
  let cg = 0
  let sg = 0
  let ig = 0
  let base = paise
  if (mode === 'add') {
    if (supply === 'intra') {
      cg = part(paise, rate, 200000)
      sg = cg
    } else ig = part(paise, rate, 100000)
  } else {
    if (supply === 'intra') {
      cg = part(paise, rate, 2 * (100000 + rate))
      sg = cg
    } else ig = part(paise, rate, 100000 + rate)
    base = paise - cg - sg - ig
  }
  const tax = cg + sg + ig
  return { taxable: base / 100, cgst: cg / 100, sgst: sg / 100, igst: ig / 100, tax: tax / 100, total: (base + tax) / 100 }
}

/** a × b ÷ c to the nearest whole paisa, halves up. Big integers: at a thousand crore, a × b no longer fits a double. */
function part(a: number, b: number, c: number): number {
  const d = BigInt(c)
  return Number((BigInt(2) * BigInt(a) * BigInt(b) + d) / (BigInt(2) * d))
}

export interface EmiYear {
  year: number
  months: number
  principal: number
  interest: number
  balance: number
}
export interface EmiResult {
  emi: number
  months: number
  principal: number
  interest: number
  total: number
  years: EmiYear[]
}

/**
 * Equated monthly instalment on a reducing balance, interest charged monthly at rate/12.
 * EMI = P·i·(1+i)^n / ((1+i)^n − 1). Yearly rows are rounded to the rupee and made to foot:
 * the principal column adds up to the loan exactly, and total interest is the sum of the interest column.
 */
export function emi(principal: number, annualPct: number, months: number): EmiResult {
  const P = Math.round(principal)
  const n = Math.max(1, Math.round(months))
  const i = annualPct / 1200
  const pow = Math.pow(1 + i, n)
  const e = i === 0 ? P / n : (P * i * pow) / (pow - 1)
  const years: EmiYear[] = []
  let bal = P
  let yp = 0
  let yi = 0
  let paidPrincipal = 0
  for (let m = 1; m <= n; m++) {
    const int = bal * i
    const prin = m === n ? bal : e - int
    bal -= prin
    yp += prin
    yi += int
    if (m % 12 === 0 || m === n) {
      let p = Math.round(yp)
      if (m === n) p = P - paidPrincipal
      paidPrincipal += p
      years.push({ year: Math.ceil(m / 12), months: m % 12 === 0 ? 12 : m % 12, principal: p, interest: Math.round(yi), balance: P - paidPrincipal })
      yp = 0
      yi = 0
    }
  }
  const interest = years.reduce((s, y) => s + y.interest, 0)
  return { emi: e, months: n, principal: P, interest, total: P + interest, years }
}

export interface SipYear {
  year: number
  monthly: number
  invested: number
  value: number
}
export interface SipResult {
  invested: number
  value: number
  gain: number
  years: SipYear[]
}

/**
 * Monthly SIP. Each instalment is invested on the first day of the month and grows at annual/12 a month:
 * FV = M · ((1+i)^n − 1) / i · (1+i). With a step-up, the instalment rises once a year (rounded to the rupee).
 */
export function sip(monthly: number, annualPct: number, years: number, stepUpPct = 0): SipResult {
  const i = annualPct / 1200
  const ny = Math.max(1, Math.round(years))
  let m = Math.round(monthly)
  let value = 0
  let invested = 0
  const rows: SipYear[] = []
  for (let y = 1; y <= ny; y++) {
    for (let k = 0; k < 12; k++) {
      value = (value + m) * (1 + i)
      invested += m
    }
    rows.push({ year: y, monthly: m, invested, value: Math.round(value) })
    m = Math.round(m * (1 + stepUpPct / 100))
  }
  const v = Math.round(value)
  return { invested, value: v, gain: v - invested, years: rows }
}
