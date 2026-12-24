// India-time helpers and table-slot logic. The restaurant keeps IST whatever the visitor's clock says.
import { CLOSED_DAY, services, type Service } from '@/content/site'

export interface Now {
  /** yyyy-mm-dd in India */
  date: string
  /** 0 Sunday … 6 Saturday */
  day: number
  /** minutes from midnight */
  minutes: number
}
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const DAYS_LONG = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

export function nowIST(d = new Date()): Now {
  const ist = new Date(d.getTime() + (d.getTimezoneOffset() + 330) * 60000)
  return { date: iso(ist), day: ist.getDay(), minutes: ist.getHours() * 60 + ist.getMinutes() }
}
function iso(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
export function parseISO(s: string): Date {
  const [y, m, d] = s.split('-').map(Number)
  return new Date(y, m - 1, d)
}
export function addDays(s: string, n: number): string {
  const d = parseISO(s)
  d.setDate(d.getDate() + n)
  return iso(d)
}
export function dayOf(s: string): number {
  return parseISO(s).getDay()
}
export function clock(mins: number): string {
  const h = Math.floor(mins / 60)
  const m = mins % 60
  const h12 = ((h + 11) % 12) + 1
  return `${h12}:${String(m).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`
}
export function dateParts(s: string) {
  const d = parseISO(s)
  return { wd: DAYS[d.getDay()], wdLong: DAYS_LONG[d.getDay()], day: d.getDate(), mon: MONTHS[d.getMonth()], year: d.getFullYear() }
}
/** "Sat, 26 Dec 2026" */
export function niceDate(s: string, long = false): string {
  const p = dateParts(s)
  return `${long ? p.wdLong : p.wd}, ${p.day} ${p.mon} ${p.year}`
}

export type SlotState = 'open' | 'few' | 'full' | 'passed' | 'large'
export interface Slot {
  service: Service['id']
  minutes: number
  label: string
  state: SlotState
}
function hash(s: string): number {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return (h >>> 0) / 4294967295
}
export const LEAD_MIN = 45

/** Every slot for a date, with its state for this party size at this moment. */
export function slotsFor(date: string, party: number, now: Now): Slot[] {
  const day = dayOf(date)
  if (day === CLOSED_DAY) return []
  const out: Slot[] = []
  for (const s of services) {
    if (!s.days.includes(day)) continue
    for (let m = s.firstSeat; m <= s.lastSeat; m += 30) {
      let state: SlotState = 'open'
      const r = hash(`${date}-${m}`)
      const weekend = day === 5 || day === 6
      const prime = s.id === 'dinner' && m >= 20 * 60 && m <= 21 * 60
      const pFull = prime ? (weekend ? 0.55 : 0.25) : weekend ? 0.18 : 0.08
      if (r < pFull) state = 'full'
      else if (r < pFull + 0.2) state = 'few'
      // tables for 7 or 8 turn only at the start or the end of a service
      if (state !== 'full' && party >= 7 && party < 9 && s.id === 'dinner' && m > 19 * 60 + 30 && m < 21 * 60 + 30) state = 'large'
      if (party >= 9 && state === 'full') state = 'open' // the Baithak is booked separately
      if (date < now.date || (date === now.date && m < now.minutes + LEAD_MIN)) state = 'passed'
      out.push({ service: s.id, minutes: m, label: clock(m), state })
    }
  }
  return out
}
export function isBookable(st: SlotState): boolean {
  return st === 'open' || st === 'few'
}

/** One line for the header of the home page: open now, opens later today, or the next service. */
export function statusLine(now: Now): { open: boolean; text: string } {
  const today = services.filter((s) => s.days.includes(now.day))
  for (const s of today) if (now.minutes >= s.open && now.minutes < s.close) return { open: true, text: `Open now until ${clock(s.close)}` }
  const later = today.find((s) => now.minutes < s.open)
  if (later) return { open: false, text: `${later.label} today from ${clock(later.open)}` }
  for (let i = 1; i <= 7; i++) {
    const day = (now.day + i) % 7
    const s = services.find((x) => x.days.includes(day))
    if (s) return { open: false, text: `Closed now. ${s.label} ${i === 1 ? 'tomorrow' : 'on ' + DAYS_LONG[day]} from ${clock(s.open)}` }
  }
  return { open: false, text: 'Closed now' }
}
