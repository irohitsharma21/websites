// Local calendar dates as 'yyyy-mm-dd' strings. Dates are always built with new Date(y, m - 1, d),
// never parsed from a string, so a visitor's timezone can never shift a night.

export type ISODate = string

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const MONTHS_LONG = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const DAYS_LONG = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

/** Column headers for a Monday-first week. */
export const WEEKDAYS: { short: string; long: string }[] = [1, 2, 3, 4, 5, 6, 0].map((d) => ({ short: DAYS[d]!.slice(0, 2), long: DAYS_LONG[d]! }))

const pad = (n: number) => String(n).padStart(2, '0')

export function toISO(d: Date): ISODate {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

export function isValidISO(s: unknown): s is ISODate {
  if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false
  const [y, m, d] = s.split('-').map(Number) as [number, number, number]
  const dt = new Date(y, m - 1, d)
  return dt.getFullYear() === y && dt.getMonth() === m - 1 && dt.getDate() === d
}

export function parseISO(s: ISODate): Date {
  const [y, m, d] = s.split('-').map(Number) as [number, number, number]
  return new Date(y, m - 1, d)
}

export function todayISO(): ISODate {
  return toISO(new Date())
}

export function addDays(iso: ISODate, n: number): ISODate {
  const d = parseISO(iso)
  return toISO(new Date(d.getFullYear(), d.getMonth(), d.getDate() + n))
}

/** Same day-of-month in another month, clamped to that month's length. */
export function addMonthsISO(iso: ISODate, n: number): ISODate {
  const d = parseISO(iso)
  const first = new Date(d.getFullYear(), d.getMonth() + n, 1)
  const last = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate()
  return toISO(new Date(first.getFullYear(), first.getMonth(), Math.min(d.getDate(), last)))
}

/** Nights between check-in and check-out (b − a in whole days). */
export function diffNights(a: ISODate, b: ISODate): number {
  const A = parseISO(a)
  const B = parseISO(b)
  return Math.round((Date.UTC(B.getFullYear(), B.getMonth(), B.getDate()) - Date.UTC(A.getFullYear(), A.getMonth(), A.getDate())) / 86400000)
}

/** Every night of a stay: check-in up to, not including, check-out. */
export function eachNight(checkIn: ISODate, checkOut: ISODate): ISODate[] {
  const n = diffNights(checkIn, checkOut)
  const out: ISODate[] = []
  for (let i = 0; i < n; i++) out.push(addDays(checkIn, i))
  return out
}

/** 0 = Sunday … 6 = Saturday. */
export function weekday(iso: ISODate): number {
  return parseISO(iso).getDay()
}

/** "Fri, 12 Feb 2027" */
export function formatLong(iso: ISODate): string {
  const d = parseISO(iso)
  return `${DAYS[d.getDay()]}, ${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`
}

/** "Fri 12 Feb" */
export function formatDay(iso: ISODate): string {
  const d = parseISO(iso)
  return `${DAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]}`
}

/** "12 Feb 2027" */
export function formatDate(iso: ISODate): string {
  const d = parseISO(iso)
  return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`
}

/** "Friday, 12 February 2027" — for screen readers. */
export function formatSpoken(iso: ISODate): string {
  const d = parseISO(iso)
  return `${DAYS_LONG[d.getDay()]}, ${d.getDate()} ${MONTHS_LONG[d.getMonth()]} ${d.getFullYear()}`
}

/** "12–15 Feb 2027", "27 Feb – 2 Mar 2027", "30 Dec 2026 – 2 Jan 2027" */
export function formatRange(a: ISODate, b: ISODate): string {
  const A = parseISO(a)
  const B = parseISO(b)
  if (A.getFullYear() !== B.getFullYear()) return `${formatDate(a)} – ${formatDate(b)}`
  if (A.getMonth() !== B.getMonth()) return `${A.getDate()} ${MONTHS[A.getMonth()]} – ${formatDate(b)}`
  return `${A.getDate()}–${formatDate(b)}`
}

export interface YearMonth {
  year: number
  /** 0–11 */
  month: number
}

export function yearMonthOf(iso: ISODate): YearMonth {
  const d = parseISO(iso)
  return { year: d.getFullYear(), month: d.getMonth() }
}

export function shiftMonth(ym: YearMonth, n: number): YearMonth {
  const d = new Date(ym.year, ym.month + n, 1)
  return { year: d.getFullYear(), month: d.getMonth() }
}

/** Negative when a is before b. */
export function compareMonth(a: YearMonth, b: YearMonth): number {
  return a.year * 12 + a.month - (b.year * 12 + b.month)
}

/** "February 2027" */
export function monthLabel(ym: YearMonth): string {
  return `${MONTHS_LONG[ym.month]} ${ym.year}`
}

/** Weeks of a month, Monday first; null pads the days that belong to other months. */
export function monthGrid(ym: YearMonth): (ISODate | null)[][] {
  const first = new Date(ym.year, ym.month, 1)
  const days = new Date(ym.year, ym.month + 1, 0).getDate()
  const lead = (first.getDay() + 6) % 7
  const cells: (ISODate | null)[] = []
  for (let i = 0; i < lead; i++) cells.push(null)
  for (let d = 1; d <= days; d++) cells.push(`${ym.year}-${pad(ym.month + 1)}-${pad(d)}`)
  while (cells.length % 7) cells.push(null)
  const weeks: (ISODate | null)[][] = []
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7))
  return weeks
}
