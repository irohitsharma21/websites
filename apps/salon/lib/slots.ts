// The demo diary. Each stylist's taken hours are made up from a hash of their name and the date,
// so the same day always shows the same diary. Nothing is fetched or stored.
export const OPEN = 10 * 60
export const CLOSE = 20 * 60
export const STEP = 30
export const CLOSED_DOW = 2 // Tuesday

export const STARTS: number[] = []
for (let t = OPEN; t <= CLOSE - STEP; t += STEP) STARTS.push(t)

function hash(str: string): number {
  let h = 2166136261
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}
function rng(seed: number) {
  let a = seed
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export type Block = [number, number]

export function busyBlocks(stylistId: string, dateKey: string): Block[] {
  const r = rng(hash(`${stylistId}:${dateKey}`))
  const n = 1 + Math.floor(r() * 2)
  const out: Block[] = []
  for (let i = 0; i < n; i++) {
    const start = OPEN + Math.floor(r() * 18) * STEP
    const len = (1 + Math.floor(r() * 3)) * STEP
    out.push([start, Math.min(CLOSE, start + len)])
  }
  return out
}

export type SlotState = 'free' | 'busy' | 'late'

export function slotState(start: number, total: number, blocks: Block[]): SlotState {
  for (const [a, b] of blocks) if (start < b && start + Math.max(total, STEP) > a) return 'busy'
  if (start + total > CLOSE) return 'late'
  return 'free'
}

export interface Day {
  key: string
  wk: string
  num: number
  label: string
  closed: boolean
}

export function nextDays(n = 6): Day[] {
  const now = new Date()
  const out: Day[] = []
  for (let i = 1; i <= n; i++) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i)
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
    out.push({
      key,
      wk: d.toLocaleDateString('en-IN', { weekday: 'short' }),
      num: d.getDate(),
      label: d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' }),
      closed: d.getDay() === CLOSED_DOW,
    })
  }
  return out
}

export function fmtTime(min: number): string {
  const h = Math.floor(min / 60)
  const m = min % 60
  const h12 = h % 12 === 0 ? 12 : h % 12
  return `${h12}:${String(m).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`
}

export function fmtDuration(min: number): string {
  const h = Math.floor(min / 60)
  const m = min % 60
  if (h === 0) return `${m} min`
  if (m === 0) return `${h} h`
  return `${h} h ${String(m).padStart(2, '0')} min`
}
