// The geometry and the type-fitting maths of the hero. Pure functions shared by the spring engine,
// the flat fallback and the 3D barbell. Units: 1 = 1% of the stage width; y runs down from the top.

export const LETTERS = ['B', 'H', 'A', 'A', 'R'] as const
export const BAR_KG = 20
export const MAX_SIDE = 5
export const MAX_KG = 270
export const PLATES = [25, 20, 10, 5] as const
/** Thickness and radius of each plate; a 2.2 m bar is 104 units long, so 1 m = 47.3 units. */
export const PLATE: Record<number, { t: number; r: number }> = {
  25: { t: 3.0, r: 10.6 },
  20: { t: 2.5, r: 10.6 },
  10: { t: 1.6, r: 10.6 },
  5: { t: 1.1, r: 5.6 },
}
export const BAR = { half: 52, sleeve: 31.4, collar: 32.6, rShaft: 0.66, rSleeve: 1.18, rCollar: 1.8, t: 1.32 }
const GAP = 0.14
const STACK0 = BAR.collar + 0.12
const WORD_LEFT = 2
const CELL = 19.2
const FILL = 0.95
/** Position of each letter along the bar: -1 is the left edge of the stage, 1 the right. */
export const U = [0, 1, 2, 3, 4].map((i) => (WORD_LEFT + CELL * (i + 0.5) - 50) / 50)

export interface Geom {
  /** Stage height in units. */
  H: number
  floor: number
  /** Height of the letters with nothing on the bar. */
  cap: number
  /** Font size that gives that height (Anybody's cap height is 0.675 em). */
  F: number
  /** Tall, narrow screens get a bigger barbell: plate radius, plate thickness and bar radius scales. */
  k: number
  kt: number
  kb: number
}
export function makeGeom(wPx: number, hPx: number, topPx: number, bottomPx: number): Geom {
  const unit = wPx / 100
  const H = hPx / unit
  const floor = H - bottomPx / unit
  const k = Math.max(1, Math.min(1.6, 1 + (H / 100 - 0.85) * 0.55))
  // Tall enough that a single pair of 25s still shows whole under the header; the heavier the bar, the lower it sits.
  const cap = Math.max(12, Math.min(125, (floor - topPx / unit - PLATE[25].r * k - 0.5) / 0.82))
  return { H, floor, cap, F: cap / 0.675, k, kt: 1 + (k - 1) * 0.5, kb: 1 + (k - 1) * 0.7 }
}

// Advance widths (em) of Anybody's B, H, A, R at wdth 50/75/100/125/150 (rows) × wght 100/300/500/700/900 (columns),
// measured from the font file. They let us choose the exact axis values that make a letter fill its slot.
const WD = [50, 75, 100, 125, 150]
const ADV: Record<string, number[][]> = {
  B: [[0.0845, 0.152, 0.2315, 0.295, 0.372], [0.311, 0.368, 0.4345, 0.488, 0.553], [0.5375, 0.5835, 0.638, 0.6815, 0.734], [0.7645, 0.8, 0.8415, 0.875, 0.9155], [0.991, 1.016, 1.045, 1.0685, 1.097]],
  H: [[0.087, 0.154, 0.2325, 0.295, 0.3715], [0.3035, 0.364, 0.435, 0.4915, 0.5605], [0.52, 0.574, 0.6375, 0.688, 0.7495], [0.7365, 0.784, 0.84, 0.8845, 0.939], [0.953, 0.994, 1.0425, 1.081, 1.128]],
  A: [[0.081, 0.1515, 0.234, 0.3, 0.38], [0.327, 0.3875, 0.458, 0.5145, 0.5835], [0.573, 0.6235, 0.6825, 0.7295, 0.787], [0.8195, 0.8595, 0.907, 0.945, 0.991], [1.0655, 1.096, 1.1315, 1.16, 1.195]],
  R: [[0.086, 0.154, 0.234, 0.298, 0.376], [0.29, 0.351, 0.423, 0.4805, 0.5505], [0.494, 0.548, 0.612, 0.6625, 0.7245], [0.698, 0.7455, 0.8005, 0.845, 0.899], [0.902, 0.9425, 0.9895, 1.0275, 1.0735]],
}
const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v)

/** The heaviest weight at which the narrowest width still fits the advance we need (tall, narrow screens). */
function maxWeightFor(need: number): number {
  const row = ADV.A[0]
  if (need >= row[4]) return 900
  if (need <= row[0]) return 100
  for (let i = 0; i < 4; i++) if (need <= row[i + 1]) return 100 + 200 * (i + (need - row[i]) / (row[i + 1] - row[i]))
  return 900
}
/** Choose the width-axis value at which `ch`, at this weight, has the advance we need. */
function fit(ch: string, wght: number, need: number): { wdth: number; adv: number } {
  const g = clamp((wght - 100) / 200, 0, 3.9999)
  const gi = Math.floor(g)
  const gf = g - gi
  const col = ADV[ch].map((row) => row[gi] + (row[gi + 1] - row[gi]) * gf)
  if (need <= col[0]) return { wdth: WD[0], adv: col[0] }
  for (let i = 0; i < 4; i++) {
    if (need <= col[i + 1]) return { wdth: WD[i] + (25 * (need - col[i])) / (col[i + 1] - col[i]), adv: need }
  }
  return { wdth: WD[4], adv: col[4] }
}

export const loadOf = (plates: number[]) => BAR_KG + 2 * plates.reduce((a, b) => a + b, 0)
export const fracOf = (kg: number) => clamp((kg - BAR_KG) / (MAX_KG - BAR_KG), 0, 1)
/** Where the system comes to rest for a load fraction t: squat depth, end droop, font weight. */
export const qEq = (t: number) => 0.06 + 0.44 * Math.pow(Math.max(0, t), 0.8)
export const dEq = (t: number) => 0.5 + 3.4 * t
export const wghtOf = (t: number) => 240 + 660 * Math.pow(t, 0.7)

export interface LetterFont {
  wght: number
  wdth: number
  /** Horizontal scale that makes the glyph exactly fill its slot. */
  sx: number
  /** Height (as a fraction of the unloaded height) this font state was solved for. */
  s: number
}
/**
 * Font axes for each letter at load fraction t (the calm, non-ringing part of the motion).
 * c is how much of the bar the word is carrying: 0 with the bar in the air (tall, light letters), 1 with it resting.
 */
export function fontState(g: Geom, t: number, c: number): LetterFont[] {
  const q = c * qEq(t)
  const D = c * dEq(t)
  const ss = U.map((u) => (g.cap * (1 - q) - D * u * u) / g.cap)
  const need = ss.map((s) => (CELL * FILL) / (g.F * s))
  const wght = Math.min(240 + c * (wghtOf(t) - 240), maxWeightFor(Math.min(...need) * 1.25))
  return U.map((_, i) => {
    const { wdth, adv } = fit(LETTERS[i], wght, need[i])
    return { wght, wdth, sx: (CELL * FILL) / (adv * g.F), s: ss[i] }
  })
}
export const variation = (f: LetterFont) => `"wght" ${f.wght.toFixed(1)}, "wdth" ${f.wdth.toFixed(1)}`

/** Centre line of the bar at u, for squat depth q, end droop D and tilt T (before any lift). */
export const barY = (g: Geom, u: number, q: number, D: number, T: number) => g.floor - g.cap * (1 - q) - (BAR.t * g.kb) / 2 + D * u * u + T * u

export function letterTransform(g: Geom, i: number, f: LetterFont, q: number, D: number, T: number, grow: number): string {
  const u = U[i]
  const sy = clamp((g.cap * (1 - q) - D * u * u - T * u) / g.cap, 0.12, 1.3)
  // A squashed letter spreads a little; a stretched one narrows.
  const spread = 1 + clamp(((f.s - sy) / f.s) * 0.4, -0.04, 0.04)
  const x = WORD_LEFT + CELL * i + (CELL - CELL * FILL * spread) / 2
  return `translate(${x.toFixed(3)}em,${g.floor.toFixed(3)}em) scale(${(f.sx * spread).toFixed(4)},${(sy * grow).toFixed(4)})`
}

/** The bar is a parabola, which a quadratic Bézier draws exactly. */
export function barPath(yc: number, D: number, T: number): string {
  return `M-2 ${(yc + D * 1.08 - T * 1.04).toFixed(3)}Q50 ${(yc - D * 1.08).toFixed(3)} 102 ${(yc + D * 1.08 + T * 1.04).toFixed(3)}`
}

/** Distance from the centre of the bar to the middle of each plate in a stack. */
export function stackOffsets(kgs: number[], kt = 1): number[] {
  let x = STACK0
  return kgs.map((kg) => {
    const c = x + (PLATE[kg].t * kt) / 2
    x += PLATE[kg].t * kt + GAP
    return c
  })
}
/** Flat fallback: a plate (or collar) drawn as a rounded bar that rides the bend. yc is the bar centre at u = 0. */
export function flatTransform(side: -1 | 1, off: number, t: number, h: number, yc: number, D: number, T: number, slide = 0): string {
  const u = (side * off) / 50
  const y = yc + D * u * u + T * u
  const rot = Math.atan((2 * D * u + T) / 50)
  return `translate(${(50 + side * (off + slide) - t / 2).toFixed(3)}em,${(y - h / 2).toFixed(3)}em) rotate(${rot.toFixed(4)}rad)`
}

export function loadCaption(plates: number[]): string {
  const n = plates.length
  if (!n) return 'Just the bar. Everybody starts here.'
  if (plates.every((p) => p === 20)) return ['A plate a side.', 'Two plates a side.', 'Three plates a side.', 'Four plates a side.', 'Five plates a side. Call a spotter.'][n - 1]
  if (plates.every((p) => p === 25)) return ['One 25 a side.', 'Two 25s a side.', 'Three 25s a side.', 'Four 25s a side.', 'The bar is full. So are you.'][n - 1]
  if (n === MAX_SIDE) return 'No room left on the sleeve.'
  return `${plates.join(' + ')} a side, plus the bar.`
}
