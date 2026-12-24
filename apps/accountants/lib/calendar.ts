// The compliance calendar: recurring statutory dates, generated forward from any day.
// Dates are the usual statutory dates; the government often extends them by notification.

export type Who = 'individual' | 'business' | 'company'
export type Head = 'gst' | 'tds' | 'it' | 'roc' | 'payroll'

export const WHO: { id: Who; label: string; hint: string }[] = [
  { id: 'individual', label: 'Salaried or individual', hint: 'Salary, pension, rent, interest, capital gains' },
  { id: 'business', label: 'Business or professional', hint: 'Proprietor, partnership firm, consultant, doctor, trader' },
  { id: 'company', label: 'Company or LLP', hint: 'Private limited, one-person company, LLP' },
]
export const HEADS: { id: Head; label: string; long: string }[] = [
  { id: 'gst', label: 'GST', long: 'Goods and services tax' },
  { id: 'tds', label: 'TDS', long: 'Tax deducted at source' },
  { id: 'it', label: 'Income tax', long: 'Income tax' },
  { id: 'roc', label: 'Company law', long: 'Registrar of Companies' },
  { id: 'payroll', label: 'Payroll', long: 'PF and ESI' },
]

const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
export const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
export const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

type When = { day: number; except?: Record<number, number>; onlyMonths?: number[] } | { dates: [number, number][] }
export interface Rule {
  id: string
  title: string
  plain: string
  head: Head
  who: Who[]
  applies: string
  when: When
  period: (due: Date) => string
}
export interface Due {
  rule: Rule
  date: Date
  iso: string
  period: string
}

/** "Dec 2026" for the month before the due date */
function prevMonth(d: Date): string {
  const p = new Date(d.getFullYear(), d.getMonth() - 1, 1)
  return `${MON[p.getMonth()]} ${p.getFullYear()}`
}
/** "Oct–Dec 2026": the calendar quarter that ended most recently before the due date */
function prevQuarter(d: Date): string {
  const endMonth = Math.floor(d.getMonth() / 3) * 3 - 1 // month index of the last month of the previous quarter
  const e = new Date(d.getFullYear(), endMonth, 1)
  const s = new Date(e.getFullYear(), e.getMonth() - 2, 1)
  return `${MON[s.getMonth()]}–${MON[e.getMonth()]} ${e.getFullYear()}`
}
/** Start year of the financial year (April–March) that contains this date */
function fyStart(d: Date): number {
  return d.getMonth() >= 3 ? d.getFullYear() : d.getFullYear() - 1
}
function fyLabel(start: number): string {
  return `FY ${start}-${String((start + 1) % 100).padStart(2, '0')}`
}
/** The financial year that closed most recently before the due date */
const closedFy = (d: Date) => fyLabel(fyStart(d) - 1)
/** The financial year the due date falls in */
const runningFy = (d: Date) => fyLabel(fyStart(d))

const Q: [number, number][] = [
  [1, 0],
  [4, 0],
  [7, 0],
  [10, 0],
]
const quarterly = (day: number): [number, number][] => Q.map(([m]) => [m, day])

export const RULES: Rule[] = [
  {
    id: 'gstr1',
    title: 'GSTR-1',
    plain: 'Statement of the sales invoices you raised last month',
    head: 'gst',
    who: ['business', 'company'],
    applies: 'GST-registered businesses that file monthly: turnover above ₹5 crore, or not in the quarterly scheme',
    when: { day: 11 },
    period: prevMonth,
  },
  {
    id: 'gstr1-q',
    title: 'GSTR-1, quarterly',
    plain: 'Sales statement for the quarter, under the quarterly scheme (QRMP)',
    head: 'gst',
    who: ['business', 'company'],
    applies: 'Businesses with turnover up to ₹5 crore that chose quarterly returns',
    when: { dates: quarterly(13) },
    period: prevQuarter,
  },
  {
    id: 'gstr3b',
    title: 'GSTR-3B',
    plain: 'Summary return for last month, and the GST itself is paid with it',
    head: 'gst',
    who: ['business', 'company'],
    applies: 'GST-registered businesses that file monthly',
    when: { day: 20 },
    period: prevMonth,
  },
  {
    id: 'gstr3b-q',
    title: 'GSTR-3B, quarterly',
    plain: 'Summary return and balance of tax for the quarter (QRMP)',
    head: 'gst',
    who: ['business', 'company'],
    applies: 'Quarterly filers. The 24th applies in Chandigarh, Punjab, Haryana, Himachal and Delhi; some other states file by the 22nd',
    when: { dates: quarterly(24) },
    period: prevQuarter,
  },
  {
    id: 'pmt06',
    title: 'PMT-06',
    plain: 'Monthly GST payment for the first two months of a quarter (QRMP)',
    head: 'gst',
    who: ['business', 'company'],
    applies: 'Quarterly filers who have tax to pay for the month',
    when: { day: 25, onlyMonths: [2, 3, 5, 6, 8, 9, 11, 12] },
    period: prevMonth,
  },
  {
    id: 'cmp08',
    title: 'CMP-08',
    plain: 'Quarterly statement and payment under the composition scheme',
    head: 'gst',
    who: ['business'],
    applies: 'Small traders, makers and restaurants who opted for composition',
    when: { dates: quarterly(18) },
    period: prevQuarter,
  },
  {
    id: 'gstr4',
    title: 'GSTR-4',
    plain: 'Annual return under the composition scheme',
    head: 'gst',
    who: ['business'],
    applies: 'Composition dealers',
    when: { dates: [[6, 30]] },
    period: closedFy,
  },
  {
    id: 'gstr9',
    title: 'GSTR-9 and 9C',
    plain: 'Annual GST return, and the reconciliation with your audited accounts',
    head: 'gst',
    who: ['business', 'company'],
    applies: 'Turnover above ₹2 crore for GSTR-9; above ₹5 crore for the 9C reconciliation as well',
    when: { dates: [[12, 31]] },
    period: closedFy,
  },
  {
    id: 'tds-pay',
    title: 'TDS deposit',
    plain: 'Tax you deducted last month from salaries, rent, fees and contractors is paid in',
    head: 'tds',
    who: ['business', 'company'],
    applies: 'Every employer, company and audited business that deducted tax. Tax deducted in March is due by 30 April',
    when: { day: 7, except: { 4: 30 } },
    period: prevMonth,
  },
  {
    id: 'tds-ret',
    title: 'TDS quarterly statement',
    plain: 'Who you deducted tax from and how much, so that it shows in their tax credit',
    head: 'tds',
    who: ['business', 'company'],
    applies: 'Everyone who deducted tax in the quarter',
    when: {
      dates: [
        [1, 31],
        [5, 31],
        [7, 31],
        [10, 31],
      ],
    },
    period: prevQuarter,
  },
  {
    id: 'tds-cert',
    title: 'Salary TDS certificate',
    plain: 'Employers give each employee the yearly certificate of salary paid and tax deducted',
    head: 'tds',
    who: ['individual', 'business', 'company'],
    applies: 'Employers issue it; if you are salaried, you should have yours by this date',
    when: { dates: [[6, 15]] },
    period: closedFy,
  },
  {
    id: 'advance',
    title: 'Advance tax instalment',
    plain: 'Income tax for the running year, paid in four parts: 15%, 45%, 75% and 100% of the estimate',
    head: 'it',
    who: ['individual', 'business', 'company'],
    applies: 'Anyone whose tax for the year, after TDS, comes to ₹10,000 or more. Presumptive-scheme businesses pay it all by 15 March',
    when: {
      dates: [
        [3, 15],
        [6, 15],
        [9, 15],
        [12, 15],
      ],
    },
    period: (d) => `${{ 5: '1st of 4', 8: '2nd of 4', 11: '3rd of 4', 2: '4th of 4' }[d.getMonth()] ?? ''} · ${runningFy(d)}`,
  },
  {
    id: 'itr-ind',
    title: 'Income tax return: individuals',
    plain: 'Return for salary, pension, house property, interest and capital gains',
    head: 'it',
    who: ['individual'],
    applies: 'Individuals with no business income',
    when: { dates: [[7, 31]] },
    period: closedFy,
  },
  {
    id: 'itr-biz',
    title: 'Income tax return: business, no audit',
    plain: 'Return for proprietors, firms and professionals whose accounts need no audit',
    head: 'it',
    who: ['business'],
    applies: 'Business and professional income below the audit limits. This was 31 July for earlier years',
    when: { dates: [[8, 31]] },
    period: closedFy,
  },
  {
    id: 'tax-audit',
    title: 'Tax audit report',
    plain: 'The auditor’s report on your accounts is uploaded a month before the return',
    head: 'it',
    who: ['business', 'company'],
    applies: 'Turnover above ₹1 crore (₹10 crore where nearly all receipts and payments are digital); professionals above ₹50 lakh',
    when: { dates: [[9, 30]] },
    period: closedFy,
  },
  {
    id: 'itr-audit',
    title: 'Income tax return: companies and audit cases',
    plain: 'Return for every company, and for firms and proprietors under audit',
    head: 'it',
    who: ['business', 'company'],
    applies: 'Companies, and anyone whose accounts are audited',
    when: { dates: [[10, 31]] },
    period: closedFy,
  },
  {
    id: 'itr-late',
    title: 'Belated return: last date',
    plain: 'The final day to file a return you missed, with a late fee',
    head: 'it',
    who: ['individual', 'business', 'company'],
    applies: 'Anyone who did not file by the original date',
    when: { dates: [[12, 31]] },
    period: closedFy,
  },
  {
    id: 'pf-esi',
    title: 'PF and ESI deposit',
    plain: 'Provident fund and ESI contributions on last month’s wages',
    head: 'payroll',
    who: ['business', 'company'],
    applies: 'Employers covered by PF (20 or more staff) or ESI (10 or more)',
    when: { day: 15 },
    period: prevMonth,
  },
  {
    id: 'msme1',
    title: 'MSME-1',
    plain: 'Half-yearly return of dues to small suppliers unpaid for more than 45 days',
    head: 'roc',
    who: ['company'],
    applies: 'Companies that owe micro or small enterprises beyond 45 days',
    when: {
      dates: [
        [4, 30],
        [10, 31],
      ],
    },
    period: (d) => (d.getMonth() === 3 ? `Oct–Mar ${d.getFullYear()}` : `Apr–Sep ${d.getFullYear()}`),
  },
  {
    id: 'llp11',
    title: 'LLP Form 11',
    plain: 'Annual return of the LLP: partners and their contribution',
    head: 'roc',
    who: ['company'],
    applies: 'Every LLP',
    when: { dates: [[5, 30]] },
    period: closedFy,
  },
  {
    id: 'dpt3',
    title: 'DPT-3',
    plain: 'Return of loans and deposits standing in the company’s books on 31 March',
    head: 'roc',
    who: ['company'],
    applies: 'Every company other than a government company',
    when: { dates: [[6, 30]] },
    period: closedFy,
  },
  {
    id: 'agm',
    title: 'Annual general meeting',
    plain: 'Last day to hold the AGM and adopt the accounts',
    head: 'roc',
    who: ['company'],
    applies: 'Companies with a March year-end. One-person companies need not hold one',
    when: { dates: [[9, 30]] },
    period: closedFy,
  },
  {
    id: 'aoc4',
    title: 'AOC-4',
    plain: 'Audited financial statements filed with the Registrar, 30 days from the AGM',
    head: 'roc',
    who: ['company'],
    applies: 'Every company. The date shown assumes an AGM on 30 September',
    when: { dates: [[10, 30]] },
    period: closedFy,
  },
  {
    id: 'llp8',
    title: 'LLP Form 8',
    plain: 'Statement of accounts and solvency',
    head: 'roc',
    who: ['company'],
    applies: 'Every LLP',
    when: { dates: [[10, 30]] },
    period: closedFy,
  },
  {
    id: 'mgt7',
    title: 'MGT-7 or MGT-7A',
    plain: 'Annual return of the company filed with the Registrar, 60 days from the AGM',
    head: 'roc',
    who: ['company'],
    applies: 'Every company. The date shown assumes an AGM on 30 September',
    when: { dates: [[11, 29]] },
    period: closedFy,
  },
]

export function isoOf(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
export function fromIso(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, m - 1, d)
}
export function startOfDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate())
}
export function daysBetween(a: Date, b: Date): number {
  return Math.round((Date.UTC(b.getFullYear(), b.getMonth(), b.getDate()) - Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())) / 86400000)
}
/** "Fri, 25 Dec 2026" */
export function longDate(d: Date): string {
  return `${DAYS[d.getDay()]}, ${d.getDate()} ${MON[d.getMonth()]} ${d.getFullYear()}`
}
/** "25 Dec 2026" */
export function shortDate(d: Date): string {
  return `${d.getDate()} ${MON[d.getMonth()]} ${d.getFullYear()}`
}
export function monShort(m: number): string {
  return MON[m]
}
/** "today", "tomorrow", "in 6 days" */
export function inDays(n: number): string {
  return n === 0 ? 'today' : n === 1 ? 'tomorrow' : `in ${n} days`
}

/** Every due date from `today` (inclusive) for the next `months` months, soonest first. */
export function upcoming(today: Date, months = 12, rules: Rule[] = RULES): Due[] {
  const from = startOfDay(today)
  const to = new Date(from.getFullYear(), from.getMonth() + months, from.getDate())
  const out: Due[] = []
  for (const rule of rules) {
    for (let k = 0; k <= months; k++) {
      const y = from.getFullYear() + Math.floor((from.getMonth() + k) / 12)
      const m = (from.getMonth() + k) % 12 // 0-based
      const days: number[] = []
      if ('day' in rule.when) {
        if (!rule.when.onlyMonths || rule.when.onlyMonths.includes(m + 1)) days.push(rule.when.except?.[m + 1] ?? rule.when.day)
      } else {
        for (const [mm, dd] of rule.when.dates) if (mm === m + 1) days.push(dd)
      }
      for (const day of days) {
        const date = new Date(y, m, day)
        if (date < from || date >= to) continue
        out.push({ rule, date, iso: isoOf(date), period: rule.period(date) })
      }
    }
  }
  return out.sort((a, b) => a.date.getTime() - b.date.getTime() || a.rule.title.localeCompare(b.rule.title))
}

// ---- "Add to calendar": an .ics file built in the browser -------------------------------------
function esc(s: string): string {
  return s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n')
}
function fold(line: string): string {
  const out: string[] = []
  let cur = ''
  let bytes = 0
  for (const ch of line) {
    const b = new TextEncoder().encode(ch).length
    if (bytes + b > 73) {
      out.push(cur)
      cur = ' '
      bytes = 1
    }
    cur += ch
    bytes += b
  }
  out.push(cur)
  return out.join('\r\n')
}
const compact = (d: Date) => isoOf(d).replace(/-/g, '')

export function toIcs(dues: Due[], stamp: Date = new Date()): string {
  const ts = stamp.toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '')
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Kathuria Bisht and Co (concept website)//Compliance calendar//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'X-WR-CALNAME:Compliance due dates']
  for (const d of dues) {
    const next = new Date(d.date.getFullYear(), d.date.getMonth(), d.date.getDate() + 1)
    lines.push(
      'BEGIN:VEVENT',
      `UID:${d.rule.id}-${d.iso}@kathuria-bisht.concept`,
      `DTSTAMP:${ts}`,
      `DTSTART;VALUE=DATE:${compact(d.date)}`,
      `DTEND;VALUE=DATE:${compact(next)}`,
      `SUMMARY:${esc(`Due: ${d.rule.title} (${d.period})`)}`,
      `DESCRIPTION:${esc(`${d.rule.plain}.\nApplies to: ${d.rule.applies}.\nUsual statutory date; it can be extended by notification. From a concept website: confirm before relying on it.`)}`,
      'TRANSP:TRANSPARENT',
      'BEGIN:VALARM',
      'ACTION:DISPLAY',
      `DESCRIPTION:${esc(`${d.rule.title} is due in 3 days`)}`,
      'TRIGGER:-P3D',
      'END:VALARM',
      'END:VEVENT',
    )
  }
  lines.push('END:VCALENDAR')
  return lines.map(fold).join('\r\n') + '\r\n'
}
