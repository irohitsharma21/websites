// A still ribbon for places without the live one (share image, 404, header mark).
const COLORS = ['#E8432E', '#E8432E', '#F0573F', '#C93522', '#B02D1D', '#F47C63', '#7A2A33']

export interface StillStrand {
  d: string
  c: string
  o: number
  w: number
}

export function stillRibbon(n: number, w: number, h: number, seed = 11): StillStrand[] {
  let a = seed
  const r = () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
  const out: StillStrand[] = []
  const f = (x: number) => x.toFixed(1)
  for (let i = 0; i < n; i++) {
    const g = (i + 0.5) / n - 0.5
    const j = r() * 2 - 1
    const y0 = h * 0.2 + g * h * 0.1
    const y1 = h * 0.62 + g * h * 0.34 + j * 3
    const y2 = h * 0.4 + g * h * 0.16
    const y3 = h * 0.78 + g * h * 0.5 + j * 10
    const x3 = w * (1.02 - r() * 0.05)
    out.push({
      d: `M${f(-w * 0.02)} ${f(y0)} C${f(w * 0.16)} ${f(y0)} ${f(w * 0.2)} ${f(y1)} ${f(w * 0.36)} ${f(y1)} S${f(w * 0.52)} ${f(y2)} ${f(w * 0.66)} ${f(y2)} S${f(w * 0.86)} ${f(y3 - h * 0.08)} ${f(x3)} ${f(y3)}`,
      c: COLORS[Math.floor(r() * COLORS.length)],
      o: 0.6 + r() * 0.38,
      w: 0.8 + r() * 0.9,
    })
  }
  return out
}
