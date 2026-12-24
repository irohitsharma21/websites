// Every choice the visitor can make, and the arithmetic of the price slip. One source for the page, the 3D
// scene and the enquiry, so a figure can never differ between them.
export type MetalId = 'y22' | 'y18' | 'r18' | 'w18' | 'pt'
export type StoneId = 'diamond' | 'ruby' | 'emerald' | 'sapphire'
export type CutId = 'round' | 'oval'

export interface Design {
  metal: MetalId
  stone: StoneId
  cut: CutId
  carat: number
  size: number
  engraving: string
}

export const DEFAULT_DESIGN: Design = { metal: 'y18', stone: 'diamond', cut: 'round', carat: 1, size: 14, engraving: '' }

export interface Metal {
  id: MetalId
  name: string
  short: string
  fineness: string
  note: string
  /** g per cubic centimetre */
  density: number
  /** Indicative rupees per gram used by this concept. */
  rate: number
  making: number
  /** Linear-ish sRGB reflectance for the renderer and the swatch. */
  color: string
  swatch: string
}

export const METALS: Metal[] = [
  { id: 'y22', name: '22k yellow gold', short: '22k yellow', fineness: '916', note: 'The deep yellow of Indian wedding gold. The band is 22k; the claws are 18k so they hold.', density: 17.7, rate: 11850, making: 0.13, color: '#f3b648', swatch: 'linear-gradient(135deg,#fbe3a0,#d9992b 55%,#8c5a12)' },
  { id: 'y18', name: '18k yellow gold', short: '18k yellow', fineness: '750', note: 'Paler and harder than 22k. The usual choice for a ring worn every day.', density: 15.5, rate: 9700, making: 0.13, color: '#eec06a', swatch: 'linear-gradient(135deg,#fdeebf,#dcb057 55%,#8f6a24)' },
  { id: 'r18', name: '18k rose gold', short: '18k rose', fineness: '750', note: 'Gold alloyed with copper. Warm against most Indian skin tones.', density: 15.1, rate: 9700, making: 0.13, color: '#e9a58c', swatch: 'linear-gradient(135deg,#fbd9cb,#d99378 55%,#8e4f3c)' },
  { id: 'w18', name: '18k white gold', short: '18k white', fineness: '750', note: 'Rhodium plated. Looks like platinum, weighs less; replating every two years is free here.', density: 15.8, rate: 9700, making: 0.14, color: '#e6e3dc', swatch: 'linear-gradient(135deg,#ffffff,#cfccc5 55%,#7d7a74)' },
  { id: 'pt', name: 'Platinum 950', short: 'Platinum', fineness: '950', note: 'Naturally white and the heaviest on the hand. It does not need plating.', density: 20.7, rate: 5600, making: 0.24, color: '#d9dadc', swatch: 'linear-gradient(135deg,#f7f8fa,#b9bcc2 55%,#6b6e75)' },
]

export interface Stone {
  id: StoneId
  name: string
  note: string
  /** Rupees for one carat, round cut. */
  base: number
  swatch: string
}

export const STONES: Stone[] = [
  { id: 'diamond', name: 'Diamond', note: 'Natural, G colour, VS clarity, excellent cut.', base: 460000, swatch: 'linear-gradient(135deg,#ffffff,#cfe0ea 50%,#8fa3b3)' },
  { id: 'ruby', name: 'Ruby', note: 'Heated, pigeon-blood red, eye clean.', base: 135000, swatch: 'linear-gradient(135deg,#ff7a8a,#c1122f 50%,#5c0414)' },
  { id: 'emerald', name: 'Emerald', note: 'Minor oil, bright green, lightly included as emeralds are.', base: 92000, swatch: 'linear-gradient(135deg,#7fe0b0,#0f8a57 50%,#064028)' },
  { id: 'sapphire', name: 'Blue sapphire', note: 'Heated, royal blue, eye clean.', base: 118000, swatch: 'linear-gradient(135deg,#8fb2ff,#1f45c4 50%,#0b1c5e)' },
]

export const CUTS: { id: CutId; name: string; note: string; factor: number; claws: number }[] = [
  { id: 'round', name: 'Round brilliant', note: '57 facets, six claws', factor: 1, claws: 6 },
  { id: 'oval', name: 'Oval', note: 'Longer on the finger, four claws', factor: 0.93, claws: 4 },
]

export const CARATS = [0.5, 0.75, 1, 1.5, 2]
export const SIZES = Array.from({ length: 22 }, (_, i) => i + 5) // Indian sizes 5 to 26
export const ENGRAVING_MAX = 18

export const metalById = (id: MetalId) => METALS.find((m) => m.id === id) ?? METALS[1]
export const stoneById = (id: StoneId) => STONES.find((s) => s.id === id) ?? STONES[0]
export const cutById = (id: CutId) => CUTS.find((c) => c.id === id) ?? CUTS[0]

/** Indian ring size = inside circumference in millimetres minus 40. */
export const sizeToDiameter = (size: number) => (40 + size) / Math.PI
export const circumferenceToSize = (mm: number) => Math.round(mm - 40)
/** Girdle width in millimetres for a carat weight (a one-carat round diamond is 6.5 mm). */
export const stoneWidth = (carat: number, cut: CutId) => 6.5 * Math.cbrt(carat) * (cut === 'oval' ? 0.87 : 1)
export const OVAL_STRETCH = 1.36

export function cleanEngraving(text: string) {
  return text.replace(/[^A-Za-z0-9 .&'·\-]/g, '').slice(0, ENGRAVING_MAX)
}

export interface SlipLine {
  key: string
  label: string
  detail: string
  amount: number
}
export interface Slip {
  grams: number
  lines: SlipLine[]
  subtotal: number
  gst: number
  total: number
}

const round10 = (n: number) => Math.round(n / 10) * 10

export function metalGrams(d: Design) {
  const m = metalById(d.metal)
  const band = 3.56 * Math.PI * (sizeToDiameter(d.size) + 1.8)
  const head = 30 * Math.pow(d.carat, 2 / 3)
  return Math.round(((band + head) / 1000) * m.density * 100) / 100
}

export function priceOf(d: Design): Slip {
  const m = metalById(d.metal)
  const s = stoneById(d.stone)
  const c = cutById(d.cut)
  const grams = metalGrams(d)
  const metal = round10(grams * m.rate)
  const stone = Math.round((s.base * Math.pow(d.carat, 1.7) * c.factor) / 100) * 100
  const making = round10(metal * m.making)
  const setting = c.claws === 6 ? 2800 : 2400
  const lines: SlipLine[] = [
    { key: 'metal', label: m.name, detail: `${grams.toFixed(2)} g × ₹${m.rate.toLocaleString('en-IN')} per gram`, amount: metal },
    { key: 'stone', label: `${s.name}, ${c.name.toLowerCase()}`, detail: `${d.carat.toFixed(2)} carat, lab-certified`, amount: stone },
    { key: 'making', label: 'Making', detail: `${Math.round(m.making * 100)}% of metal value`, amount: making },
    { key: 'setting', label: 'Setting', detail: `${c.claws} claws, set by hand`, amount: setting },
  ]
  if (d.engraving.trim()) lines.push({ key: 'engraving', label: 'Engraving', detail: `“${d.engraving.trim()}” inside the band`, amount: 0 })
  const subtotal = lines.reduce((a, l) => a + l.amount, 0)
  const gst = Math.round(subtotal * 0.03)
  return { grams, lines, subtotal, gst, total: subtotal + gst }
}

export function describe(d: Design) {
  return `${metalById(d.metal).name}, ${d.carat.toFixed(2)} ct ${stoneById(d.stone).name.toLowerCase()}, ${cutById(d.cut).name.toLowerCase()}, size ${d.size}`
}

/** Compact, human-readable share code: y18-diamond-round-100-14[-text] */
export function encodeDesign(d: Design) {
  const p = new URLSearchParams()
  p.set('m', d.metal)
  p.set('s', d.stone)
  p.set('c', d.cut)
  p.set('ct', String(d.carat))
  p.set('z', String(d.size))
  if (d.engraving.trim()) p.set('e', d.engraving.trim())
  return p.toString()
}

export function decodeDesign(search: string): Design | null {
  const p = new URLSearchParams(search)
  if (!p.get('m')) return null
  const d: Design = { ...DEFAULT_DESIGN }
  const m = p.get('m') as MetalId
  if (METALS.some((x) => x.id === m)) d.metal = m
  const s = p.get('s') as StoneId
  if (STONES.some((x) => x.id === s)) d.stone = s
  const c = p.get('c') as CutId
  if (CUTS.some((x) => x.id === c)) d.cut = c
  const ct = Number(p.get('ct'))
  if (CARATS.includes(ct)) d.carat = ct
  const z = Number(p.get('z'))
  if (SIZES.includes(z)) d.size = z
  d.engraving = cleanEngraving(p.get('e') ?? '')
  return d
}
