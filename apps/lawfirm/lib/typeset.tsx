// Typesetting for running text. Copy is written plainly in content/*.ts; this adds what a compositor
// would: non-breaking spaces where a line must not break, and small capitals for acronyms and am/pm.
// Pure function, so it runs at build time on the server and (for the finder) in the browser alike.
import type { ReactNode } from 'react'

const NB = '\u00A0'
const MONTHS = 'January|February|March|April|May|June|July|August|September|October|November|December'
const RE_DAY_MONTH = new RegExp(`(\\d{1,2}) (?=(?:${MONTHS})\\b)`, 'g')
const RE_MONTH_YEAR = new RegExp(`\\b(${MONTHS}) (?=\\d{4})`, 'g')

/** Insert non-breaking spaces: Section 138 · 30 days · Act, 1881 · 21 November 2025 · ₹2 crore. */
export function glue(s: string): string {
  let out = s
    .replace(/\b(Sections?|Orders?|Rules?|Articles?|Class|Form|Chapter|Part) (?=[\dIVXLC(])/g, `$1${NB}`)
    .replace(/(\d) (?=(?:days?|weeks?|months?|years?|hours?|minutes?|working|per cent|lakh|crore|am|pm|noon)\b)/g, `$1${NB}`)
    .replace(/\b(Act|Code|Rules|Sanhita|Scheme|Regulations), (?=\d{4})/g, `$1,${NB}`)
    .replace(RE_DAY_MONTH, `$1${NB}`)
    .replace(RE_MONTH_YEAR, `$1${NB}`)
  // keep the last short word with its neighbour, so a paragraph never ends on a stranded word
  if (out.length > 48) out = out.replace(/ (\S{1,9})$/, `${NB}$1`)
  return out
}

const TOKEN = /\b([A-Z]{2,})(s?)\b|(\d[\u00A0 ]?)(am|pm)\b/g

/** Text with acronyms and am/pm wrapped for small capitals (class "sc" in globals.css). */
export function typeset(input: string): ReactNode {
  const s = glue(input)
  const out: ReactNode[] = []
  let last = 0
  let k = 0
  TOKEN.lastIndex = 0
  for (let m = TOKEN.exec(s); m; m = TOKEN.exec(s)) {
    if (m.index > last) out.push(s.slice(last, m.index))
    if (m[1]) {
      out.push(
        <span key={k++} className="sc">
          {m[1]}
        </span>,
      )
      if (m[2]) out.push(m[2])
    } else {
      out.push(m[3].replace(' ', NB))
      out.push(
        <span key={k++} className="sc">
          {m[4]}
        </span>,
      )
    }
    last = TOKEN.lastIndex
  }
  if (last === 0) return s
  if (last < s.length) out.push(s.slice(last))
  return out
}

export function T({ children }: { children: string }) {
  return <>{typeset(children)}</>
}

/** ₹7,500 with Indian digit grouping (kept local so the fee tables need no client code). */
const inr = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 })
export const rupees = (n: number) => `₹${inr.format(n)}`
export const rupeeRange = (from: number, to: number) => `${rupees(from)}–${rupees(to)}`
