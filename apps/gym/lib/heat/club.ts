// The booking rules of the app: who is in which class, on which date. Everything is worked out from the timetable
// in content/gym.ts plus what this person did; nothing leaves the browser.
import { sessions, nowParts, type Session } from '@/content/gym'

export type Lift = 'Squat' | 'Bench' | 'Deadlift'
export interface LiftSet { lift: Lift; kg: number; reps: number; at: number }
export interface State {
  name: string
  plan: 'coached' | 'unlimited'
  /** class key → a place, or the waiting list */
  mine: Record<string, 'in' | 'wait'>
  /** class key → who has arrived (index in the list, -1 is this member) */
  here: Record<string, number[]>
  /** class key → who called to say they cannot come */
  gone: Record<string, number[]>
  sets: LiftSet[]
}
export const EMPTY: State = { name: '', plan: 'coached', mine: {}, here: {}, gone: {}, sets: [] }
export const STORE = 'bhaar-app:1'
export const WEEK_LIMIT = 3

/** Invented first names: this gym and its members do not exist. */
const NAMES = ['Simran', 'Arjun', 'Jasleen', 'Rohan', 'Mehak', 'Karan', 'Navdeep', 'Ishita', 'Fateh', 'Aditi', 'Zorawar', 'Pooja', 'Imran', 'Harleen', 'Dev', 'Amrit', 'Nikhil', 'Rubina', 'Gagan', 'Sana', 'Tejas', 'Kiran', 'Yuvraj', 'Anaya', 'Manpreet', 'Farhan', 'Divya', 'Lakshay', 'Preeti', 'Sahil']
const WOMEN = ['Simran', 'Jasleen', 'Mehak', 'Ishita', 'Aditi', 'Pooja', 'Harleen', 'Rubina', 'Sana', 'Anaya', 'Divya', 'Preeti']

function hash(text: string) {
  let h = 2166136261
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619)
  h ^= h >>> 15
  h = Math.imul(h, 2246822507)
  return (h ^ (h >>> 13)) >>> 0
}

export interface Slot { key: string; date: Date; s: Session }
const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
export function dayAt(now: Date, offset: number) {
  return new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset)
}
export function slotsOn(date: Date): Slot[] {
  const { day } = nowParts(date)
  return sessions.filter((s) => s.day === day).map((s) => ({ key: `${iso(date)}_${s.id}`, date, s }))
}
export function slotOf(key: string): Slot | null {
  const [d, id] = key.split('_')
  const s = sessions.find((x) => x.id === id)
  const [y, m, n] = d.split('-').map(Number)
  return s && y ? { key, date: new Date(y, m - 1, n), s } : null
}
export const startOf = (x: Slot) => new Date(x.date.getTime() + x.s.start * 60000)
export const endOf = (x: Slot) => new Date(startOf(x).getTime() + x.s.mins * 60000)
export type Phase = 'open' | 'on' | 'over'
export const phaseOf = (x: Slot, now: Date): Phase => (now < startOf(x) ? 'open' : now < endOf(x) ? 'on' : 'over')

/** The people who booked before you opened the app. The same class on the same date always gives the same list. */
export function roster(x: Slot): string[] {
  const h = hash(x.key)
  const share = 0.4 + (h % 1000) / 1430 + (x.s.start > 1020 ? 0.12 : 0)
  const n = Math.max(1, Math.min(x.s.spots, Math.floor(x.s.spots * share)))
  const pool = [...(x.s.cls === 'women' ? WOMEN : NAMES)]
  const out: string[] = []
  for (let i = 0; i < n; i++) out.push(pool.splice(hash(`${x.key}${i}`) % pool.length, 1)[0])
  return out
}

export interface Fill { people: { i: number; name: string }[]; me?: 'in' | 'wait'; taken: number; free: number; full: boolean; heat: number }
export function fillOf(x: Slot, st: State): Fill {
  const gone = st.gone[x.key] ?? []
  const people = roster(x).map((name, i) => ({ i, name })).filter((p) => !gone.includes(p.i))
  const me = st.mine[x.key]
  const taken = people.length + (me === 'in' ? 1 : 0)
  const free = Math.max(0, x.s.spots - taken)
  return { people, me, taken, free, full: free === 0, heat: taken / x.s.spots }
}

/** Monday of the week a date falls in. */
const weekOf = (d: Date) => iso(dayAt(d, -nowParts(d).day))
export const usedInWeek = (st: State, d: Date) =>
  Object.entries(st.mine).filter(([k, v]) => v === 'in' && weekOf(slotOf(k)?.date ?? new Date(0)) === weekOf(d)).length

export type Refusal = 'limit' | 'started' | 'clash' | null
export function canBook(x: Slot, st: State, now: Date): Refusal {
  if (phaseOf(x, now) !== 'open') return 'started'
  if (st.plan === 'coached' && usedInWeek(st, x.date) >= WEEK_LIMIT) return 'limit'
  const mine = Object.keys(st.mine).map(slotOf)
  if (mine.some((m) => m && m.key !== x.key && startOf(m) < endOf(x) && startOf(x) < endOf(m))) return 'clash'
  return null
}

export type Action =
  | { do: 'book'; key: string }
  | { do: 'leave'; key: string }
  | { do: 'here'; key: string; i: number }
  | { do: 'gone'; key: string; i: number }
  | { do: 'set'; set: LiftSet }
  | { do: 'unset'; at: number }
  | { do: 'name'; name: string }
  | { do: 'plan'; plan: State['plan'] }
  | { do: 'reset' }

export function reduce(st: State, a: Action): State {
  switch (a.do) {
    case 'book': {
      const x = slotOf(a.key)
      if (!x || st.mine[a.key]) return st
      return { ...st, mine: { ...st.mine, [a.key]: fillOf(x, st).full ? 'wait' : 'in' } }
    }
    case 'leave': {
      const { [a.key]: _, ...mine } = st.mine
      const here = { ...st.here, [a.key]: (st.here[a.key] ?? []).filter((i) => i !== -1) }
      return { ...st, mine, here }
    }
    case 'here': {
      const now = st.here[a.key] ?? []
      return { ...st, here: { ...st.here, [a.key]: now.includes(a.i) ? now.filter((i) => i !== a.i) : [...now, a.i] } }
    }
    case 'gone': {
      const next: State = { ...st, gone: { ...st.gone, [a.key]: [...(st.gone[a.key] ?? []), a.i] } }
      // a place came free: the waiting list moves up by itself
      const x = slotOf(a.key)
      if (x && next.mine[a.key] === 'wait' && !fillOf(x, next).full) next.mine = { ...next.mine, [a.key]: 'in' }
      return next
    }
    case 'set':
      return { ...st, sets: [a.set, ...st.sets].slice(0, 60) }
    case 'unset':
      return { ...st, sets: st.sets.filter((s) => s.at !== a.at) }
    case 'name':
      return { ...st, name: a.name.slice(0, 24) }
    case 'plan':
      return { ...st, plan: a.plan }
    case 'reset':
      return EMPTY
  }
}

/** Plates for one side of a 20 kg bar, heaviest first. */
export const PLATES = [25, 20, 15, 10, 5, 2.5, 1.25] as const
export function platesFor(kg: number): number[] {
  let side = (kg - 20) / 2
  const out: number[] = []
  for (const p of PLATES) while (side >= p - 0.001) { out.push(p); side -= p }
  return out
}

/** Cold to white-hot, the same scale as the thermal picture. */
export function heatColor(t: number) {
  const stops = [[176, 22, 158], [226, 30, 92], [255, 92, 26], [255, 178, 31]]
  const v = Math.max(0, Math.min(1, t)) * (stops.length - 1)
  const i = Math.min(stops.length - 2, Math.floor(v))
  return `rgb(${stops[i].map((c, k) => Math.round(c + (stops[i + 1][k] - c) * (v - i))).join(' ')})`
}

export function waitText(x: Slot, now: Date) {
  const days = Math.round((x.date.getTime() - dayAt(now, 0).getTime()) / 864e5)
  if (days > 1) return `in ${days} days`
  const m = Math.max(1, Math.round((startOf(x).getTime() - now.getTime()) / 60000))
  if (m < 60) return `in ${m} min`
  const h = Math.floor(m / 60)
  if (h >= 24) return 'tomorrow'
  return m % 60 ? `in ${h} h ${m % 60} min` : `in ${h} h`
}
/** 5:30 and pm, apart, because the time is set very large. */
export function bigTime(mins: number): [string, string] {
  const h = Math.floor(mins / 60)
  return [`${h % 12 === 0 ? 12 : h % 12}:${String(mins % 60).padStart(2, '0')}`, h < 12 ? 'am' : 'pm']
}

export function icsFor(x: Slot, title: string, place: string) {
  const f = (d: Date) => d.toISOString().replace(/[-:]|\.\d{3}/g, '')
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Bhaar app concept//EN', 'BEGIN:VEVENT', `UID:${x.key}@bhaar.example`, `DTSTAMP:${f(new Date())}`, `DTSTART:${f(startOf(x))}`, `DTEND:${f(endOf(x))}`, `SUMMARY:${title}`, `LOCATION:${place.replace(/,/g, '\\,')}`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n')
}
