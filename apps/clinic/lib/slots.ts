// Appointment times, generated on the visitor's device from each doctor's OPD sessions.
// Which times are "already taken" is a fixed pattern per doctor and date, so the page is stable on reload.
import type { Doctor, L } from '@/content/data'

const pad = (n: number) => String(n).padStart(2, '0')
export const iso = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
export const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n)
export const fromIso = (s: string) => {
  const [y, m, d] = s.split('-').map(Number)
  return new Date(y, m - 1, d)
}

function hash(s: string) {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

export function sitsOn(doc: Doctor, date: Date) {
  return (doc.sessions[date.getDay()] ?? []).length > 0
}

/** Free start times (minutes from midnight) for a doctor on a date. */
export function freeSlots(doc: Doctor, date: Date, now: Date): number[] {
  const key = iso(date)
  const cutoff = key === iso(now) ? now.getHours() * 60 + now.getMinutes() + 30 : -1
  const out: number[] = []
  for (const [from, to] of doc.sessions[date.getDay()] ?? []) {
    for (let m = from; m + doc.slot <= to; m += doc.slot) {
      if (m < cutoff) continue
      if (hash(`${doc.id}|${key}|${m}`) % 100 < 36) continue
      out.push(m)
    }
  }
  return out
}

export function nextFree(doc: Doctor, now: Date): { date: Date; time: number } | null {
  for (let i = 0; i < 10; i++) {
    const date = addDays(now, i)
    const slots = freeSlots(doc, date, now)
    if (slots.length) return { date, time: slots[0] }
  }
  return null
}

// ——— Words for dates and times, in both languages ———
const DAY_EN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const DAY_HI = ['रवि', 'सोम', 'मंगल', 'बुध', 'गुरु', 'शुक्र', 'शनि']
const MON_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const MON_HI = ['जनवरी', 'फ़रवरी', 'मार्च', 'अप्रैल', 'मई', 'जून', 'जुलाई', 'अगस्त', 'सितंबर', 'अक्टूबर', 'नवंबर', 'दिसंबर']

const clock = (m: number, short = false) => {
  const h = Math.floor(m / 60)
  const mm = m % 60
  const h12 = h % 12 === 0 ? 12 : h % 12
  return short && mm === 0 ? String(h12) : `${h12}:${pad(mm)}`
}
const periodHi = (m: number) => (m < 720 ? 'सुबह' : m < 960 ? 'दोपहर' : m < 1200 ? 'शाम' : 'रात')
export const period = (m: number): 'morning' | 'afternoon' | 'evening' => (m < 720 ? 'morning' : m < 960 ? 'afternoon' : 'evening')

/** 1040 → "5:20 pm" / "शाम 5:20 बजे" */
export function timeText(m: number): L {
  return { en: `${clock(m)} ${m < 720 ? 'am' : 'pm'}`, hi: `${periodHi(m)} ${clock(m)} बजे` }
}
/** Short label for a time button: the Hindi period is given by the group heading. */
export function timeLabel(m: number): L {
  return { en: `${clock(m)} ${m < 720 ? 'am' : 'pm'}`, hi: clock(m) }
}
/** [540, 780] → "9 am – 1 pm" / "सुबह 9 से दोपहर 1 बजे" */
export function rangeText(from: number, to: number): L {
  return {
    en: `${clock(from, true)} ${from < 720 ? 'am' : 'pm'} – ${clock(to, true)} ${to < 720 ? 'am' : 'pm'}`,
    hi: `${periodHi(from)} ${clock(from, true)} से ${periodHi(to)} ${clock(to, true)} बजे`,
  }
}
/** "Sat, 26 Dec" / "शनि, 26 दिसंबर" */
export function dateText(d: Date): L {
  return { en: `${DAY_EN[d.getDay()]}, ${d.getDate()} ${MON_EN[d.getMonth()]}`, hi: `${DAY_HI[d.getDay()]}, ${d.getDate()} ${MON_HI[d.getMonth()]}` }
}
export function dayWord(d: Date, now: Date): L {
  const diff = Math.round((new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime() - new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()) / 86400000)
  if (diff === 0) return { en: 'Today', hi: 'आज' }
  if (diff === 1) return { en: 'Tomorrow', hi: 'कल' }
  return { en: DAY_EN[d.getDay()], hi: DAY_HI[d.getDay()] }
}
export function dayMonth(d: Date): L {
  return { en: `${d.getDate()} ${MON_EN[d.getMonth()]}`, hi: `${d.getDate()} ${MON_HI[d.getMonth()]}` }
}

const WEEK = [1, 2, 3, 4, 5, 6, 0]
function daysText(days: number[]): L {
  const idx = days.map((d) => WEEK.indexOf(d)).sort((a, b) => a - b)
  const run = idx.length >= 3 && idx.every((v, i) => i === 0 || v === idx[i - 1] + 1)
  if (run) {
    const a = WEEK[idx[0]]
    const b = WEEK[idx[idx.length - 1]]
    return { en: `${DAY_EN[a]} to ${DAY_EN[b]}`, hi: `${DAY_HI[a]} से ${DAY_HI[b]}` }
  }
  return { en: idx.map((i) => DAY_EN[WEEK[i]]).join(', '), hi: idx.map((i) => DAY_HI[WEEK[i]]).join(', ') }
}

/** OPD timings in words, e.g. [{ days: "Mon, Wed, Fri", time: "10 am – 1 pm" }, …] */
export function scheduleLines(doc: Doctor): { days: L; time: L }[] {
  const byRange = new Map<string, { from: number; to: number; days: number[] }>()
  for (const d of WEEK) {
    for (const [from, to] of doc.sessions[d] ?? []) {
      const key = `${from}-${to}`
      const row = byRange.get(key) ?? { from, to, days: [] }
      row.days.push(d)
      byRange.set(key, row)
    }
  }
  const first = (r: { days: number[] }) => Math.min(...r.days.map((d) => WEEK.indexOf(d)))
  return [...byRange.values()].sort((a, b) => first(a) - first(b) || a.from - b.from).map((r) => ({ days: daysText(r.days), time: rangeText(r.from, r.to) }))
}

export const WEEK_ORDER = WEEK
export const DAY_NAMES: L[] = WEEK.map((d) => ({ en: DAY_EN[d], hi: DAY_HI[d] }))
