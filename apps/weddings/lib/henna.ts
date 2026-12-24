// Henna line-work, generated: a mandala whose rings are single continuous strokes (so they can be drawn on),
// and the pieces of a paisley vine.
const f = (n: number) => n.toFixed(1)
export const MANDALA_SIZE = 680
const C = MANDALA_SIZE / 2
const TAU = Math.PI * 2
/** Every ring starts just before "straight down" and runs clockwise, so the visible quarter is drawn first. */
const A0 = Math.PI / 2 - 0.1
const pt = (r: number, a: number) => `${f(C + r * Math.cos(a))} ${f(C + r * Math.sin(a))}`

export function circle(r: number): string {
  return `M${pt(r, A0)}A${r} ${r} 0 1 1 ${pt(r, A0 + Math.PI)}A${r} ${r} 0 1 1 ${pt(r, A0)}`
}
export function petals(r1: number, r2: number, n: number, bulge = 0.8, phase = 0): string {
  const da = TAU / n
  let d = ''
  for (let k = 0; k < n; k++) {
    const a = A0 + phase * da + k * da
    const rc = r1 + (r2 - r1) * bulge
    if (k === 0) d += `M${pt(r1, a)}`
    d += `Q${pt(rc, a + da * 0.06)} ${pt(r2, a + da / 2)}Q${pt(rc, a + da * 0.94)} ${pt(r1, a + da)}`
  }
  return d
}
export function scallops(r: number, h: number, n: number): string {
  const da = TAU / n
  let d = `M${pt(r, A0)}`
  for (let k = 0; k < n; k++) {
    const a = A0 + k * da
    d += `Q${pt(r + h * 2, a + da / 2)} ${pt(r, a + da)}`
  }
  return d
}
export function dots(r: number, n: number, phase = 0): { cx: number; cy: number }[] {
  return Array.from({ length: n }, (_, k) => {
    const a = A0 + ((k + phase) / n) * TAU
    return { cx: Number(f(C + r * Math.cos(a))), cy: Number(f(C + r * Math.sin(a))) }
  })
}

export const MANDALA_RINGS: string[] = [
  circle(15),
  petals(21, 58, 12),
  circle(64),
  scallops(72, 8, 24),
  circle(72),
  petals(92, 170, 10, 0.82),
  petals(104, 148, 10, 0.78),
  circle(178),
  scallops(178, 7, 40),
  circle(198),
  petals(206, 264, 16, 0.82, 0.5),
  petals(206, 238, 16, 0.74, 0.5),
  circle(272),
  scallops(272, 11, 44),
]
export const MANDALA_DOTS: { r: number; items: { cx: number; cy: number }[] }[] = [
  { r: 2.6, items: dots(84, 28) },
  { r: 4.2, items: dots(124, 10, 0.5) },
  { r: 2.4, items: dots(188, 48) },
  { r: 3.2, items: dots(250, 16, 1) },
  { r: 3, items: dots(300, 22, 0.5) },
]

/** One wave of the vine, 170 units long, drawn right to left. */
export const VINE = {
  stem: 'M170 60C140 20 110 20 85 60S30 100 0 60',
  leaf: 'M121 35C117 15 99 5 85 9C89 27 105 37 121 35Z',
  vein: 'M121 35L95 15',
  curl: 'M47 85C51 106 76 111 82 95C86 83 72 77 67 87',
  dots: [
    [74, 2],
    [64, 9],
    [92, 108],
  ] as [number, number][],
}
export const PAISLEY = {
  outer: 'M84 38C92 48 108 40 106 26C104 8 82 6 70 18C48 40 16 58 8 95C0 130 20 165 60 165C100 165 122 135 114 100C108 74 88 64 80 50',
  inner: 'M62 150C36 150 22 128 28 102C33 80 52 66 68 52C74 64 96 78 100 102C104 130 88 150 62 150Z',
  eye: 'M62 124a12 12 0 1 1 .1 0M62 102v-14M50 96l-6-9M74 96l6-9',
  dots: [
    [-3, 92],
    [-7, 114],
    [-1, 138],
    [15, 158],
    [39, 173],
    [64, 177],
    [90, 171],
    [112, 155],
    [62, 112],
  ] as [number, number][],
}
