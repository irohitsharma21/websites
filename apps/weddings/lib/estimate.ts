import type { FnId } from '@/content/functions'

export type LineId = 'venue' | 'catering' | 'decor' | 'photo' | 'music' | 'mehndi' | 'makeup' | 'planning'
export type CityId = 'ncr' | 'jai' | 'udr' | 'chd' | 'lko' | 'hil'
export type StyleId = 1 | 2 | 3

export interface Plan {
  fns: FnId[]
  guests: number
  city: CityId
  style: StyleId
  adj: Partial<Record<LineId, number>>
  off: LineId[]
}

export const FN_ORDER: FnId[] = ['haldi', 'mehndi', 'sangeet', 'reception']
export const DEFAULT_PLAN: Plan = { fns: [...FN_ORDER], guests: 250, city: 'jai', style: 2, adj: {}, off: [] }
export const GUESTS_MIN = 50
export const GUESTS_MAX = 1000
export const ADJ_MIN = -5
export const ADJ_MAX = 10

export const CITIES: { id: CityId; name: string; k: number; note: string }[] = [
  { id: 'ncr', name: 'Delhi NCR', k: 1.25, note: 'Farmhouses and hotel lawns; the highest venue rents in the north.' },
  { id: 'jai', name: 'Jaipur', k: 1, note: 'Havelis, heritage hotels and lawns close to our studio.' },
  { id: 'udr', name: 'Udaipur', k: 1.45, note: 'Lakeside palaces. Most guests stay over, so budget rooms separately.' },
  { id: 'chd', name: 'Chandigarh', k: 1.05, note: 'Resorts on the Zirakpur and Kasauli roads; good caterers.' },
  { id: 'lko', name: 'Lucknow', k: 0.9, note: 'Large lawns, generous kitchens and gentler venue rents.' },
  { id: 'hil', name: 'The hills', k: 1.3, note: 'Mussoorie, Shimla, Kasauli: smaller venues, costlier transport.' },
]

export const STYLES: { id: StyleId; name: string; note: string }[] = [
  { id: 1, name: 'Simple', note: 'Fresh flowers, one focal set-up per function, the venue’s own sound and furniture.' },
  { id: 2, name: 'Classic', note: 'Designed for each function: full floral, lighting, hired furniture, live music.' },
  { id: 3, name: 'Grand', note: 'Built sets, imported flowers, an LED stage, bigger crews and a longer guest list of vendors.' },
]

const BASE: Record<FnId, { fixed: number; per: number; plate: number; decor: number; photo: number; music: number; makeup: number; act: string }> = {
  haldi: { fixed: 50000, per: 120, plate: 850, decor: 140000, photo: 40000, music: 30000, makeup: 10000, act: 'dhol' },
  mehndi: { fixed: 70000, per: 160, plate: 1050, decor: 180000, photo: 50000, music: 45000, makeup: 15000, act: 'folk singers' },
  sangeet: { fixed: 180000, per: 380, plate: 1700, decor: 400000, photo: 85000, music: 210000, makeup: 25000, act: 'DJ, sound and lights' },
  reception: { fixed: 220000, per: 450, plate: 2100, decor: 550000, photo: 110000, music: 80000, makeup: 32000, act: 'a live trio' },
}
const STYLE_K: Record<Exclude<LineId, 'planning'>, [number, number, number]> = {
  venue: [0.8, 1, 1.5],
  catering: [0.8, 1, 1.45],
  decor: [0.6, 1, 1.9],
  photo: [0.7, 1, 1.6],
  music: [0.7, 1, 1.7],
  mehndi: [0.8, 1, 1.4],
  makeup: [0.75, 1, 1.6],
}
const FEE = [0.08, 0.09, 0.1]
const FEE_MIN = 120000
const LOW = 0.9
const HIGH = 1.18

export interface Line {
  id: LineId
  label: string
  note: string
  mid: number
  low: number
  high: number
  off: boolean
  step: number
  /** false when the line does not apply to the functions chosen (mehndi artists without a mehndi). */
  applies: boolean
}
export interface Estimate {
  lines: Line[]
  low: number
  high: number
  mid: number
  perGuestLow: number
  perGuestHigh: number
}

const LABEL: Record<LineId, string> = {
  venue: 'Venue',
  catering: 'Catering',
  decor: 'Decor and flowers',
  photo: 'Photo and video',
  music: 'Music and sound',
  mehndi: 'Mehndi artists',
  makeup: 'Hair and makeup',
  planning: 'Planning fee',
}
export const LINE_ORDER: LineId[] = ['venue', 'catering', 'decor', 'photo', 'music', 'mehndi', 'makeup', 'planning']

function listWords(items: string[]): string {
  if (items.length <= 1) return items.join('')
  return `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`
}

export function estimate(plan: Plan): Estimate {
  const fns = FN_ORDER.filter((f) => plan.fns.includes(f))
  const g = plan.guests
  const city = CITIES.find((c) => c.id === plan.city) ?? CITIES[1]
  const k = city.k
  const kHalf = 1 + (k - 1) * 0.5
  const si = plan.style - 1
  const n = fns.length
  const plural = n === 1 ? '' : 's'

  const raw: Record<Exclude<LineId, 'planning'>, number> = { venue: 0, catering: 0, decor: 0, photo: 0, music: 0, mehndi: 0, makeup: 0 }
  const plates: number[] = []
  for (const f of fns) {
    const b = BASE[f]
    raw.venue += (b.fixed + b.per * g) * k * STYLE_K.venue[si]
    const plate = Math.round((b.plate * k * STYLE_K.catering[si]) / 50) * 50
    plates.push(plate)
    raw.catering += plate * g
    raw.decor += b.decor * (0.6 + (0.4 * g) / 150) * k * STYLE_K.decor[si]
    raw.photo += b.photo * kHalf * STYLE_K.photo[si]
    raw.music += b.music * (0.8 + (0.2 * g) / 150) * kHalf * STYLE_K.music[si]
    raw.makeup += b.makeup * kHalf * STYLE_K.makeup[si]
  }
  const hasMehndi = fns.includes('mehndi')
  const mehndiGuests = Math.round((g * 0.5) / 10) * 10
  if (hasMehndi) raw.mehndi = (22000 + 300 * mehndiGuests) * kHalf * STYLE_K.mehndi[si]

  const notes: Record<LineId, string> = {
    venue: n ? `Lawn or hall, power backup and permissions for ${n} function${plural}` : 'Choose at least one function',
    catering: n
      ? `${plates.length > 1 && Math.min(...plates) !== Math.max(...plates) ? `₹${group(Math.min(...plates))}–${group(Math.max(...plates))}` : `₹${group(plates[0])}`} a plate × ${group(g)} guests${n > 1 ? ` × ${n} meals` : ''}`
      : '',
    decor: 'Flowers, fabric, lighting, furniture and labour',
    photo: `One photo and video team across ${n} function${plural}`,
    music: n ? `${listWords(fns.map((f) => BASE[f].act))}`.replace(/^./, (c) => c.toUpperCase()) : '',
    mehndi: hasMehndi ? `The bride’s mehndi, and artists for about ${group(mehndiGuests)} guests` : 'Add the mehndi function to include this',
    makeup: `The bride’s hair and makeup for ${n} function${plural}`,
    planning: `${Math.round(FEE[si] * 100)}% of the budget we manage, minimum ₹1.2 lakh`,
  }

  const lines: Line[] = []
  let sub = 0
  for (const id of LINE_ORDER) {
    if (id === 'planning') continue
    const step = clampStep(plan.adj[id] ?? 0)
    const applies = n > 0 && (id !== 'mehndi' || hasMehndi)
    const off = plan.off.includes(id)
    const mid = applies ? raw[id] * (1 + step * 0.1) : 0
    if (!off) sub += mid
    lines.push({ id, label: LABEL[id], note: notes[id], mid, low: mid * LOW, high: mid * HIGH, off, step, applies })
  }
  const feeStep = clampStep(plan.adj.planning ?? 0)
  const feeOff = plan.off.includes('planning')
  const fee = n > 0 ? Math.max(FEE_MIN, sub * FEE[si]) * (1 + feeStep * 0.1) : 0
  lines.push({ id: 'planning', label: LABEL.planning, note: notes.planning, mid: fee, low: Math.max(n > 0 ? FEE_MIN * (1 + feeStep * 0.1) : 0, fee * LOW), high: fee * HIGH, off: feeOff, step: feeStep, applies: n > 0 })

  let low = 0
  let high = 0
  let mid = 0
  for (const l of lines) {
    if (l.off || !l.applies) continue
    low += l.low
    high += l.high
    mid += l.mid
  }
  return { lines, low, high, mid, perGuestLow: g ? low / g : 0, perGuestHigh: g ? high / g : 0 }
}

function clampStep(n: number): number {
  return Math.max(ADJ_MIN, Math.min(ADJ_MAX, Math.round(n)))
}

const groupFmt = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 })
export function group(n: number): string {
  return groupFmt.format(n)
}
function trim(n: number, d: number): string {
  return n.toFixed(d).replace(/\.0+$/, '')
}
function lakh(n: number): string {
  return trim(n / 1e5, n >= 2e6 ? 0 : 1)
}
function small(n: number): string {
  return group(Math.round(n / 500) * 500)
}
/** One figure: ₹45,000 · ₹4.2 lakh · ₹1.25 crore */
export function money(n: number): string {
  if (n >= 9995000) return `₹${trim(n / 1e7, 2)} crore`
  if (n >= 99750) return `₹${lakh(n)} lakh`
  return `₹${small(n)}`
}
/** A range with an en dash: ₹4.2–5.1 lakh */
export function moneyRange(lo: number, hi: number): string {
  if (hi <= 0) return '₹0'
  if (lo >= 9995000) return `₹${trim(lo / 1e7, 2)}–${trim(hi / 1e7, 2)} crore`
  if (lo >= 99750 && hi < 9995000) return `₹${lakh(lo)}–${lakh(hi)} lakh`
  if (hi < 99750) return `₹${small(lo)}–${small(hi)}`
  return `${money(lo)} – ${money(hi)}`
}

const F_CODE: Record<FnId, string> = { haldi: 'h', mehndi: 'm', sangeet: 's', reception: 'r' }
const L_CODE: Record<LineId, string> = { venue: 'v', catering: 'c', decor: 'd', photo: 'p', music: 'u', mehndi: 'm', makeup: 'k', planning: 'n' }

export function encodePlan(p: Plan): string {
  const q = new URLSearchParams()
  q.set('f', FN_ORDER.filter((f) => p.fns.includes(f)).map((f) => F_CODE[f]).join('') || '-')
  q.set('g', String(p.guests))
  q.set('c', p.city)
  q.set('s', String(p.style))
  const a = LINE_ORDER.filter((l) => (p.adj[l] ?? 0) !== 0).map((l) => `${L_CODE[l]}${p.adj[l]}`).join('.')
  if (a) q.set('a', a)
  const x = LINE_ORDER.filter((l) => p.off.includes(l)).map((l) => L_CODE[l]).join('')
  if (x) q.set('x', x)
  return q.toString()
}

/** Returns null when the query carries no plan at all. Anything malformed falls back to the default for that field. */
export function decodePlan(search: string): Plan | null {
  const q = new URLSearchParams(search)
  if (!q.has('f') && !q.has('g') && !q.has('c') && !q.has('s')) return null
  const plan: Plan = { ...DEFAULT_PLAN, fns: [...DEFAULT_PLAN.fns], adj: {}, off: [] }
  const f = q.get('f')
  if (f != null) plan.fns = FN_ORDER.filter((id) => f.includes(F_CODE[id]))
  const g = Number(q.get('g'))
  if (Number.isFinite(g) && g > 0) plan.guests = Math.max(GUESTS_MIN, Math.min(GUESTS_MAX, Math.round(g / 10) * 10))
  const c = q.get('c') as CityId | null
  if (c && CITIES.some((x) => x.id === c)) plan.city = c
  const s = Number(q.get('s'))
  if (s === 1 || s === 2 || s === 3) plan.style = s
  for (const part of (q.get('a') ?? '').split('.')) {
    const id = LINE_ORDER.find((l) => L_CODE[l] === part[0])
    const n = Number(part.slice(1))
    if (id && Number.isFinite(n) && n !== 0) plan.adj[id] = clampStep(n)
  }
  const x = q.get('x') ?? ''
  plan.off = LINE_ORDER.filter((l) => x.includes(L_CODE[l]))
  return plan
}

export function planSentence(p: Plan): string {
  const fns = FN_ORDER.filter((f) => p.fns.includes(f))
  const city = CITIES.find((c) => c.id === p.city)?.name ?? 'Jaipur'
  const style = STYLES.find((s) => s.id === p.style)?.name ?? 'Classic'
  const names = fns.map((f) => f[0].toUpperCase() + f.slice(1))
  return `${listWords(names) || 'No functions'} for ${group(p.guests)} guests in ${city}, ${style.toLowerCase()} styling`
}
