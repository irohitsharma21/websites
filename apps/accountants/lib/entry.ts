// Reads what a person typed or pasted into a figure box: "2,50,000", "₹ 2.5 lakh", "Rs. 5,000/-", "२५०००", "12%".

const UNIT: [RegExp, number][] = [
  [/^\s*(?:crores?|cr)\b/i, 1e7],
  [/^\s*(?:lakhs?|lacs?|lac|l)\b/i, 1e5],
  [/^\s*(?:thousand|hazaar|k)\b/i, 1e3],
]

export interface Entry {
  /** What stays in the box: digits and at most one point. */
  text: string
  /** null while there is no figure yet. */
  value: number | null
  /** A minus sign was dropped. */
  minus: boolean
  /** There was something in it, but no figure. */
  noFigure: boolean
}

export function readEntry(raw: string, before = ''): Entry {
  // one stray key inside a figure is dropped; it must not cut the figure in two
  let t = raw
  let minus = false
  if (raw.length === before.length + 1) {
    let i = 0
    while (i < before.length && before[i] === raw[i]) i++
    if (/[^\d.०-९]/.test(raw[i])) {
      t = raw.slice(0, i) + raw.slice(i + 1)
      minus = /[-−–]/.test(raw[i])
    }
  }
  t = t.replace(/[०-९]/g, (d) => String(d.charCodeAt(0) - 0x966))
  const m = /(?:\d[\d,\s\u00a0\u202f']*(?:\.[\d.]*)?|\.\d[\d.]*)/.exec(t)
  if (!m) {
    const dot = t.trim() === '.'
    return { text: dot ? '.' : '', value: null, minus, noFigure: !dot && t.trim() !== '' }
  }
  let text = m[0].replace(/[^\d.]/g, '')
  const dot = text.indexOf('.')
  if (dot !== -1) text = text.slice(0, dot + 1) + text.slice(dot + 1).replace(/\./g, '')
  let value = Number(text)
  const after = t.slice(m.index + m[0].length)
  const unit = UNIT.find(([re]) => re.test(after))
  if (unit) {
    value = Math.round(value * unit[1] * 100) / 100
    text = String(value)
  }
  return { text, value, minus: minus || /[-−–]\s*(?:₹|rs\.?|inr)?\s*$/i.test(t.slice(0, m.index)), noFigure: false }
}
