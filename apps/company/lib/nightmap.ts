// The network drawn as light on a dark ground: glowing lanes, consignments as moving points of amber light,
// hubs that pulse. Pure drawing code for a 2D canvas; the components own the loop, the camera and the state.
import { MAP, cities, cityById, laneKey, lanes, points } from '@/content/network'

export interface View {
  /** Map point at the centre of the canvas, and CSS pixels per map unit. */
  cx: number
  cy: number
  k: number
}

/** Fit the whole network into a box given in CSS pixels relative to the canvas. */
export function fitView(box: { x: number; y: number; w: number; h: number }, canvasW: number, canvasH: number, shrink = 0.96): View {
  const k = Math.min(box.w / MAP.w, box.h / MAP.h) * shrink
  return {
    k,
    cx: MAP.w / 2 - (box.x + box.w / 2 - canvasW / 2) / k,
    cy: MAP.h / 2 - (box.y + box.h / 2 - canvasH / 2) / k,
  }
}

export function pathLengths(path: string[]): number[] {
  const acc = [0]
  for (let i = 1; i < path.length; i++) {
    const [x1, y1] = points[path[i - 1]]
    const [x2, y2] = points[path[i]]
    acc.push(acc[i - 1] + Math.hypot(x2 - x1, y2 - y1))
  }
  return acc
}

export function pointAt(path: string[], acc: number[], f: number): [number, number] {
  const d = Math.max(0, Math.min(1, f)) * acc[acc.length - 1]
  let i = 1
  while (i < acc.length - 1 && acc[i] < d) i++
  const seg = acc[i] - acc[i - 1] || 1
  const u = (d - acc[i - 1]) / seg
  const [x1, y1] = points[path[i - 1]]
  const [x2, y2] = points[path[i]]
  return [x1 + (x2 - x1) * u, y1 + (y2 - y1) * u]
}

const MOVERS = lanes.flatMap((l, i) => {
  const [x1, y1] = points[l.a]
  const [x2, y2] = points[l.b]
  const len = Math.hypot(x2 - x1, y2 - y1)
  const seed = (i * 0.618034) % 1
  return l.trunk
    ? [
        { i, len, dir: 1, off: seed, sp: 24 },
        { i, len, dir: -1, off: (seed + 0.47) % 1, sp: 19 },
      ]
    : [{ i, len, dir: i % 2 ? 1 : -1, off: seed, sp: 15 }]
})

let amberSprite: HTMLCanvasElement | null = null
let mintSprite: HTMLCanvasElement | null = null
function sprite(r: number, g: number, b: number): HTMLCanvasElement {
  const c = document.createElement('canvas')
  c.width = c.height = 64
  const x = c.getContext('2d')!
  const gr = x.createRadialGradient(32, 32, 0, 32, 32, 32)
  gr.addColorStop(0, `rgba(${r},${g},${b},1)`)
  gr.addColorStop(0.2, `rgba(${r},${g},${b},0.6)`)
  gr.addColorStop(0.5, `rgba(${r},${g},${b},0.16)`)
  gr.addColorStop(1, `rgba(${r},${g},${b},0)`)
  x.fillStyle = gr
  x.fillRect(0, 0, 64, 64)
  return c
}

const widths = new Map<string, number>()
function nameWidth(ctx: CanvasRenderingContext2D, name: string): number {
  const key = ctx.font + name
  let v = widths.get(key)
  if (v === undefined) widths.set(key, (v = ctx.measureText(name).width))
  return v
}

export interface Frame {
  ctx: CanvasRenderingContext2D
  w: number
  h: number
  dpr: number
  view: View
  /** Seconds, drives twinkle, pulses and the ambient consignments. */
  t: number
  /** 0 to 1: the network coming on from the north-west. */
  intro: number
  route: string[] | null
  /** Fraction of the route that is lit. */
  lit: number
  /** Fraction along the route where the bright consignment is, or null. */
  head: number | null
  from?: string | null
  to?: string | null
  hover?: string | null
  labels: 'all' | 'hubs' | 'none'
  font: string
  labelPx: number
  /** Names fade out before they leave this box (CSS pixels), so none is ever cut in half. */
  keep?: { l: number; t: number; r: number; b: number }
  movers: boolean
}

export function drawNight(f: Frame) {
  const { ctx, w, h, dpr, view, t } = f
  const k = view.k
  const sx = (mx: number) => (mx - view.cx) * k + w / 2
  const sy = (my: number) => (my - view.cy) * k + h / 2
  amberSprite ??= sprite(255, 184, 60)
  mintSprite ??= sprite(120, 255, 214)
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  ctx.clearRect(0, 0, w, h)
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  const z = Math.min(2.1, Math.max(0.72, k))
  const onRoute = new Set<string>()
  if (f.route) for (let i = 1; i < f.route.length; i++) onRoute.add(laneKey(f.route[i - 1], f.route[i]))
  const ord = (id: string) => (points[id][0] + points[id][1]) / (MAP.w + MAP.h)
  const reveal = (d: number, soft: number) => Math.max(0, Math.min(1, (f.intro * 1.32 - d) / soft))

  // ---- lanes: a wide soft pass, a mid pass and a bright core
  for (let pass = 0; pass < 3; pass++) {
    for (const l of lanes) {
      const a = reveal(Math.max(ord(l.a), ord(l.b)), 0.14)
      if (a <= 0) continue
      const dim = f.route && !onRoute.has(laneKey(l.a, l.b)) ? 0.7 : 1
      ctx.beginPath()
      ctx.moveTo(sx(points[l.a][0]), sy(points[l.a][1]))
      ctx.lineTo(sx(points[l.b][0]), sy(points[l.b][1]))
      if (pass === 0) {
        ctx.strokeStyle = `rgba(38,208,158,${0.13 * a * dim})`
        ctx.lineWidth = (l.trunk ? 24 : 12) * z
      } else if (pass === 1) {
        ctx.strokeStyle = `rgba(52,224,174,${0.3 * a * dim})`
        ctx.lineWidth = (l.trunk ? 8 : 3.6) * z
      } else {
        ctx.strokeStyle = `rgba(182,255,231,${0.92 * a * dim})`
        ctx.lineWidth = (l.trunk ? 2.6 : 1.15) * z
      }
      ctx.stroke()
    }
  }

  // ---- the chosen route, lit as far as the consignment has travelled
  let acc: number[] | null = null
  if (f.route && f.route.length > 1) {
    acc = pathLengths(f.route)
    if (f.lit > 0.001) {
      const d = f.lit * acc[acc.length - 1]
      ctx.beginPath()
      ctx.moveTo(sx(points[f.route[0]][0]), sy(points[f.route[0]][1]))
      for (let i = 1; i < f.route.length; i++) {
        if (acc[i] <= d) ctx.lineTo(sx(points[f.route[i]][0]), sy(points[f.route[i]][1]))
        else {
          const p = pointAt(f.route, acc, f.lit)
          ctx.lineTo(sx(p[0]), sy(p[1]))
          break
        }
      }
      ctx.strokeStyle = 'rgba(255,168,28,0.17)'
      ctx.lineWidth = 20 * z
      ctx.stroke()
      ctx.strokeStyle = 'rgba(255,186,70,0.55)'
      ctx.lineWidth = 6.5 * z
      ctx.stroke()
      ctx.strokeStyle = 'rgba(255,242,214,0.97)'
      ctx.lineWidth = 2.3 * z
      ctx.stroke()
    }
  }

  // ---- ambient consignments: amber points with a short trail
  if (f.movers) {
    const trail = 44 / k
    for (const m of MOVERS) {
      const l = lanes[m.i]
      if (reveal(Math.max(ord(l.a), ord(l.b)), 0.14) < 1) continue
      const cycle = m.len + 70
      const s = (t * m.sp + m.off * cycle) % cycle
      if (s > m.len) continue
      const a = m.dir > 0 ? points[l.a] : points[l.b]
      const b = m.dir > 0 ? points[l.b] : points[l.a]
      const ux = (b[0] - a[0]) / m.len
      const uy = (b[1] - a[1]) / m.len
      const s0 = Math.max(0, s - trail)
      const hx = sx(a[0] + ux * s)
      const hy = sy(a[1] + uy * s)
      const tx = sx(a[0] + ux * s0)
      const ty = sy(a[1] + uy * s0)
      const edge = Math.min(1, s / 14, (m.len - s) / 14)
      if (Math.abs(hx - tx) + Math.abs(hy - ty) > 0.5) {
        const g = ctx.createLinearGradient(tx, ty, hx, hy)
        g.addColorStop(0, 'rgba(255,176,32,0)')
        g.addColorStop(1, `rgba(255,206,110,${0.9 * edge})`)
        ctx.strokeStyle = g
        ctx.lineWidth = 2 * z
        ctx.beginPath()
        ctx.moveTo(tx, ty)
        ctx.lineTo(hx, hy)
        ctx.stroke()
      }
      ctx.globalCompositeOperation = 'lighter'
      ctx.globalAlpha = 0.9 * edge
      const r = 9 * z
      ctx.drawImage(amberSprite, hx - r, hy - r, r * 2, r * 2)
      ctx.globalAlpha = 1
      ctx.globalCompositeOperation = 'source-over'
    }
  }

  // ---- cities: towns coming on at dusk; hubs pulse
  for (let i = 0; i < cities.length; i++) {
    const c = cities[i]
    const a = reveal(ord(c.id), 0.08)
    if (a <= 0) continue
    const x = sx(points[c.id][0])
    const y = sy(points[c.id][1])
    if (x < -40 || y < -40 || x > w + 40 || y > h + 40) continue
    const tw = 0.78 + 0.22 * Math.sin(t * 1.7 + i * 2.4)
    ctx.globalCompositeOperation = 'lighter'
    ctx.globalAlpha = a * tw * (c.hub ? 0.95 : 0.7)
    const gr = (c.hub ? 20 : 11) * z
    ctx.drawImage(mintSprite, x - gr, y - gr, gr * 2, gr * 2)
    ctx.globalCompositeOperation = 'source-over'
    ctx.globalAlpha = a
    if (c.hub) {
      const fr = (t / 2.8 + i * 0.37) % 1
      ctx.strokeStyle = `rgba(150,255,224,${0.55 * (1 - fr)})`
      ctx.lineWidth = 1.2
      ctx.beginPath()
      ctx.arc(x, y, (7 + 24 * fr) * z, 0, Math.PI * 2)
      ctx.stroke()
      const q = 4.6 * z
      ctx.fillStyle = '#e9fff7'
      ctx.fillRect(x - q, y - q, q * 2, q * 2)
    } else {
      ctx.fillStyle = '#d9fff2'
      ctx.beginPath()
      ctx.arc(x, y, 2.4 * z, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.globalAlpha = 1
  }

  // ---- origin and destination
  if (f.from && cityById[f.from]) {
    const x = sx(points[f.from][0])
    const y = sy(points[f.from][1])
    ctx.strokeStyle = 'rgba(234,242,238,0.95)'
    ctx.lineWidth = 1.6
    ctx.beginPath()
    ctx.arc(x, y, 10 * z, 0, Math.PI * 2)
    ctx.stroke()
  }
  if (f.to && cityById[f.to]) {
    const x = sx(points[f.to][0])
    const y = sy(points[f.to][1])
    const pulse = 0.5 + 0.5 * Math.sin(t * 2.6)
    ctx.globalCompositeOperation = 'lighter'
    ctx.globalAlpha = 0.5 + 0.3 * pulse
    const gr = 26 * z
    ctx.drawImage(amberSprite, x - gr, y - gr, gr * 2, gr * 2)
    ctx.globalAlpha = 1
    ctx.globalCompositeOperation = 'source-over'
    ctx.strokeStyle = '#ffb020'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.arc(x, y, (11 + 2 * pulse) * z, 0, Math.PI * 2)
    ctx.stroke()
    ctx.fillStyle = '#ffb020'
    ctx.beginPath()
    ctx.arc(x, y, 4.6 * z, 0, Math.PI * 2)
    ctx.fill()
  }

  if (f.hover && cityById[f.hover] && f.hover !== f.to) {
    const x = sx(points[f.hover][0])
    const y = sy(points[f.hover][1])
    ctx.globalCompositeOperation = 'lighter'
    const gr = 30 * z
    ctx.drawImage(mintSprite, x - gr, y - gr, gr * 2, gr * 2)
    ctx.globalCompositeOperation = 'source-over'
    ctx.strokeStyle = '#ffb020'
    ctx.lineWidth = 1.6
    ctx.setLineDash([4, 4])
    ctx.beginPath()
    ctx.arc(x, y, 13 * z, 0, Math.PI * 2)
    ctx.stroke()
    ctx.setLineDash([])
  }

  // ---- the consignment you sent
  if (f.route && acc && f.head !== null) {
    const p = pointAt(f.route, acc, f.head)
    const q = pointAt(f.route, acc, Math.max(0, f.head - 90 / k / acc[acc.length - 1]))
    const hx = sx(p[0])
    const hy = sy(p[1])
    const g = ctx.createLinearGradient(sx(q[0]), sy(q[1]), hx, hy)
    g.addColorStop(0, 'rgba(255,255,255,0)')
    g.addColorStop(1, 'rgba(255,255,255,0.95)')
    ctx.strokeStyle = g
    ctx.lineWidth = 3.4 * z
    ctx.beginPath()
    ctx.moveTo(sx(q[0]), sy(q[1]))
    ctx.lineTo(hx, hy)
    ctx.stroke()
    ctx.globalCompositeOperation = 'lighter'
    const r = 30 * z
    ctx.drawImage(amberSprite, hx - r, hy - r, r * 2, r * 2)
    ctx.globalCompositeOperation = 'source-over'
    ctx.fillStyle = '#fff'
    ctx.beginPath()
    ctx.arc(hx, hy, 3.6 * z, 0, Math.PI * 2)
    ctx.fill()
  }

  // ---- names
  if (f.labels !== 'none') {
    const ls = f.labelPx / 13
    ctx.lineJoin = 'round'
    for (const c of cities) {
      const chosen = c.id === f.from || c.id === f.to || c.id === f.hover
      if (f.labels === 'hubs' && !c.hub && !chosen) continue
      const a = reveal(ord(c.id), 0.08)
      if (a <= 0) continue
      const x = sx(points[c.id][0]) + c.label[0] * ls * Math.max(1, z * 0.8)
      const y = sy(points[c.id][1]) + c.label[1] * ls * Math.max(1, z * 0.8)
      if (x < -80 || y < -20 || x > w + 80 || y > h + 20) continue
      ctx.font = `${c.hub || chosen ? 800 : 500} ${c.hub ? f.labelPx + 1.5 : f.labelPx}px ${f.font}`
      ctx.textAlign = c.label[2] === 'middle' ? 'center' : c.label[2]
      let show = a
      if (f.keep) {
        const tw = nameWidth(ctx, c.name)
        const left = ctx.textAlign === 'center' ? x - tw / 2 : ctx.textAlign === 'end' ? x - tw : x
        const gap = Math.min(left - f.keep.l, f.keep.r - left - tw, y - f.labelPx - f.keep.t, f.keep.b - y)
        show *= Math.max(0, Math.min(1, gap / 18))
        if (show <= 0) continue
      }
      ctx.globalAlpha = show
      ctx.strokeStyle = 'rgba(4,19,15,0.88)'
      ctx.lineWidth = 4.5
      ctx.strokeText(c.name, x, y)
      ctx.fillStyle = c.id === f.to ? '#ffcf73' : c.hub || chosen ? '#f3faf6' : 'rgba(228,241,235,0.96)'
      ctx.fillText(c.name, x, y)
      ctx.globalAlpha = 1
    }
  }
}
