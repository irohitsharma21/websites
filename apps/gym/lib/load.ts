// The geometry and the type-fitting maths of the hero. Pure functions, shared by the server render
// (settled state) and the spring engine (every frame). Units: 1 = 1% of the stage width.

export const LETTERS = ['B', 'H', 'A', 'A', 'R'] as const
/** Stage box and the things that never move. */
export const G = { W: 100, H: 52, floor: 50, cap: 36, barT: 1.3, F: 36 / 0.675, cellW: 15.2, wordLeft: 12, fill: 0.94 }
/** Position of each letter along the bar, -1 (left end) … 1 (right end). */
export const U = [-0.608, -0.304, 0, 0.304, 0.608]
export const BAR_KG = 20
export const MAX_SIDE = 5
export const MAX_KG = 270
export const PLATES = [25, 20, 10, 5] as const
export const PLATE: Record<number, { t: number; h: number }> = {
  25: { t: 1.9, h: 21.5 },
  20: { t: 1.65, h: 19.5 },
  10: { t: 1.25, h: 14.5 },
  5: { t: 0.95, h: 10.5 },
}
export const COLLAR = { x: 39.4, t: 0.9, h: 4.4 }
const GAP = 0.2
const STACK0 = 40.1

// Advance widths (em) of Anybody's B, H, A, R at wdth 50/75/100/125/150 (rows) × wght 100/300/500/700/900 (columns),
// measured from the font file. They let us choose the exact width axis value that makes a letter fill its slot.
const WD = [50, 75, 100, 125, 150]
const WG = [100, 300, 500, 700, 900]
const ADV: Record<string, number[][]> = {
  B: [[0.0845, 0.152, 0.2315, 0.295, 0.372], [0.311, 0.368, 0.4345, 0.488, 0.553], [0.5375, 0.5835, 0.638, 0.6815, 0.734], [0.7645, 0.8, 0.8415, 0.875, 0.9155], [0.991, 1.016, 1.045, 1.0685, 1.097]],
  H: [[0.087, 0.154, 0.2325, 0.295, 0.3715], [0.3035, 0.364, 0.435, 0.4915, 0.5605], [0.52, 0.574, 0.6375, 0.688, 0.7495], [0.7365, 0.784, 0.84, 0.8845, 0.939], [0.953, 0.994, 1.0425, 1.081, 1.128]],
  A: [[0.081, 0.1515, 0.234, 0.3, 0.38], [0.327, 0.3875, 0.458, 0.5145, 0.5835], [0.573, 0.6235, 0.6825, 0.7295, 0.787], [0.8195, 0.8595, 0.907, 0.945, 0.991], [1.0655, 1.096, 1.1315, 1.16, 1.195]],
  R: [[0.086, 0.154, 0.234, 0.298, 0.376], [0.29, 0.351, 0.423, 0.4805, 0.5505], [0.494, 0.548, 0.612, 0.6625, 0.7245], [0.698, 0.7455, 0.8005, 0.845, 0.899], [0.902, 0.9425, 0.9895, 1.0275, 1.0735]],
}

const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v)

/** Choose the width-axis value at which `ch`, at this weight, has the advance we need. */
function fit(ch: string, wght: number, need: number): { wdth: number; adv: number } {
  const g = clamp((wght - 100) / 200, 0, 3.9999)
  const gi = Math.floor(g)
  const gf = g - gi
  const col = ADV[ch].map((row) => row[gi] + (row[gi + 1] - row[gi]) * gf)
  if (need <= col[0]) return { wdth: WD[0], adv: col[0] }
  for (let i = 0; i < 4; i++) {
    if (need <= col[i + 1]) {
      const f = (need - col[i]) / (col[i + 1] - col[i])
      return { wdth: WD[i] + 25 * f, adv: need }
    }
  }
  return { wdth: WD[4], adv: col[4] }
}

export const loadOf = (plates: number[]) => BAR_KG + 2 * plates.reduce((a, b) => a + b, 0)
export const fracOf = (kg: number) => clamp((kg - BAR_KG) / (MAX_KG - BAR_KG), 0, 1)
/** Where the system comes to rest for a load fraction t: squat depth, end droop, font weight. */
export const qEq = (t: number) => 0.55 * Math.pow(t, 0.8)
export const dEq = (t: number) => 3.6 * t
export const wghtOf = (t: number) => 220 + 680 * Math.pow(t, 0.75)

export interface LetterFont {
  wght: number
  wdth: number
  /** Horizontal scale that makes the glyph exactly fill its slot. */
  sx: number
  /** Height (as a fraction of the unloaded height) this font state was solved for. */
  s: number
}
/** Font axes for each letter at load fraction t (the calm, non-ringing part of the motion). */
export function fontState(t: number): LetterFont[] {
  const q = qEq(t)
  const D = dEq(t)
  const wght = wghtOf(t)
  return U.map((u, i) => {
    const s = (G.cap * (1 - q) - D * u * u) / G.cap
    const { wdth, adv } = fit(LETTERS[i], wght, (G.cellW * G.fill) / (G.F * s))
    return { wght, wdth, sx: (G.cellW * G.fill) / (adv * G.F), s }
  })
}
export const variation = (f: LetterFont) => `"wght" ${f.wght.toFixed(1)}, "wdth" ${f.wdth.toFixed(1)}`

/** Centre line of the bar at u, for squat depth q, end droop D and tilt T. */
export const barY = (u: number, q: number, D: number, T: number) => G.floor - G.cap * (1 - q) - G.barT / 2 + D * u * u + T * u

export function letterTransform(i: number, f: LetterFont, q: number, D: number, T: number): string {
  const u = U[i]
  const sy = clamp((G.cap * (1 - q) - D * u * u - T * u) / G.cap, 0.18, 1.3)
  // A squashed letter spreads a little; a stretched one narrows.
  const spread = 1 + clamp(((f.s - sy) / f.s) * 0.4, -0.05, 0.05)
  const x = G.wordLeft + G.cellW * i + (G.cellW - G.cellW * G.fill * spread) / 2
  return `translate(${x.toFixed(3)}em,${G.floor}em) scale(${(f.sx * spread).toFixed(4)},${sy.toFixed(4)})`
}

/** The bar is a parabola, which a quadratic Bézier draws exactly. */
export function barPath(q: number, D: number, T: number): string {
  const yc = barY(0, q, 0, 0)
  return `M0 ${(yc + D - T).toFixed(3)}Q50 ${(yc - D).toFixed(3)} 100 ${(yc + D + T).toFixed(3)}`
}

/** Distance from the centre of the bar to the middle of each plate in a stack. */
export function stackOffsets(kgs: number[]): number[] {
  let x = STACK0
  return kgs.map((kg) => {
    const c = x + PLATE[kg].t / 2
    x += PLATE[kg].t + GAP
    return c
  })
}
export function onBarTransform(side: -1 | 1, off: number, t: number, h: number, q: number, D: number, T: number, slide = 0): string {
  const u = clamp((side * off) / 50, -1, 1)
  const y = barY(u, q, D, T)
  const rot = Math.atan((2 * D * u + T) / 50)
  return `translate(${(50 + side * (off + slide) - t / 2).toFixed(3)}em,${(y - h / 2).toFixed(3)}em) rotate(${rot.toFixed(4)}rad)`
}

export function loadCaption(plates: number[]): string {
  const n = plates.length
  if (!n) return 'Just the bar. Everybody starts here.'
  if (plates.every((p) => p === 20)) return ['A plate a side.', 'Two plates a side.', 'Three plates a side.', 'Four plates a side.', 'Five plates a side. Call a spotter.'][n - 1]
  if (plates.every((p) => p === 25)) return ['One red a side.', 'Two reds a side.', 'Three reds a side.', 'Four reds a side.', 'The bar is full. So are you.'][n - 1]
  if (n === MAX_SIDE) return 'No room left on the sleeve.'
  return `${plates.join(' + ')} a side, plus the 20 kg bar.`
}
