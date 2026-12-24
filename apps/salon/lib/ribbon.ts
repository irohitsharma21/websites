// The ribbon: many fine strands drawn on one 2D canvas. Each strand is four cubic segments
// (service node → gather point → through the stylist tile → time slot). When the booking changes,
// every strand eases to its new path through a two-stage damped filter with its own time constant,
// so one edge of the ribbon leads and the rest trails after it like combed hair. No springs.

export interface Pt {
  x: number
  y: number
}

export interface RibbonLayout {
  /** true: the page flows top to bottom (phone). false: left to right (desktop). */
  vertical: boolean
  sources: { id: string; x: number; y: number; n: number }[]
  /** vertical only: where the gathered ribbon leaves the service list */
  trunk: Pt | null
  stylist: { a: Pt; b: Pt } | null
  /** loose end while no stylist is chosen */
  tail1: Pt
  slot: Pt | null
  /** loose end while a stylist is chosen but no time */
  tail2: Pt
  slotSpread: number
}

export interface RibbonOptions {
  dpr: number
  /** idle sway */
  sway: boolean
  /** false: snap to the settled picture (reduced motion) */
  animate: boolean
  /** draw the idle sway every n-th frame */
  swayEvery: number
}

// dark edge → bright middle: the gathered ribbon reads as a glossy lock of hair
const COLORS = ['#7E1B14', '#A52516', '#C7321C', '#E03D24', '#F04A32', '#FF6344', '#FF8562', '#FFB08F', '#FFD9C4']

interface Strand {
  sid: string
  k: number
  u: number
  v: number
  tau: number
  tauF: number
  cur: Float32Array
  mid: Float32Array
  tgt: Float32Array
  f: number
  fm: number
  alive: boolean
  color: string
  w: number
  alpha: number
  phase: number
  freq: number
}

function mulberry(seed: number) {
  let a = seed
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export class Ribbon {
  private ctx: CanvasRenderingContext2D
  private strands: Strand[] = []
  private raf = 0
  private last = 0
  private clock = 0
  private w = 0
  private h = 0
  private vertical = true
  private tailA = 1
  private tailB = 1
  private tailAT = 1
  private tailBT = 1
  private visible = true
  private lastScroll = -1e6
  private frameNo = 0
  private rand = mulberry(20261225)
  private len = new Float32Array(4)
  private io: IntersectionObserver
  private dead = false

  constructor(
    private canvas: HTMLCanvasElement,
    private o: RibbonOptions,
  ) {
    this.ctx = canvas.getContext('2d')!
    this.io = new IntersectionObserver(
      (entries) => {
        this.visible = entries[entries.length - 1].isIntersecting
        if (this.visible) this.kick()
      },
      { rootMargin: '120px' },
    )
    this.io.observe(canvas)
    window.addEventListener('scroll', this.onScroll, { passive: true })
    document.addEventListener('visibilitychange', this.onVis)
  }

  private onScroll = () => {
    this.lastScroll = performance.now()
  }
  private onVis = () => {
    if (!document.hidden) this.kick()
  }

  destroy() {
    this.dead = true
    cancelAnimationFrame(this.raf)
    this.io.disconnect()
    window.removeEventListener('scroll', this.onScroll)
    document.removeEventListener('visibilitychange', this.onVis)
  }

  resize(w: number, h: number) {
    if (w === this.w && h === this.h) return
    this.w = w
    this.h = h
    this.canvas.width = Math.max(1, Math.round(w * this.o.dpr))
    this.canvas.height = Math.max(1, Math.round(h * this.o.dpr))
    this.draw()
  }

  set(L: RibbonLayout) {
    this.vertical = L.vertical
    this.tailAT = L.stylist ? 0 : 1
    this.tailBT = L.slot ? 0 : 1
    const want = new Map(L.sources.map((s, i) => [s.id, { s, i }]))
    // retire strands whose service has gone, or that are surplus
    const count = new Map<string, number>()
    for (const st of this.strands) {
      if (!st.alive) continue
      const w = want.get(st.sid)
      const c = count.get(st.sid) ?? 0
      if (!w || c >= w.s.n) st.alive = false
      else count.set(st.sid, c + 1)
    }
    const fresh: Strand[] = []
    for (const src of L.sources) {
      for (let k = count.get(src.id) ?? 0; k < src.n; k++) {
        const r = this.rand
        const st: Strand = {
          sid: src.id,
          k,
          u: r(),
          v: r() * 2 - 1,
          tau: 0,
          tauF: 150 + r() * 260,
          cur: new Float32Array(32),
          mid: new Float32Array(32),
          tgt: new Float32Array(32),
          f: 0,
          fm: 0,
          alive: true,
          color: COLORS[4],
          w: 0.9 + r() * 1.0,
          alpha: 0.7 + r() * 0.3,
          phase: r() * Math.PI * 2,
          freq: 0.45 + r() * 0.7,
        }
        fresh.push(st)
        this.strands.push(st)
      }
    }
    const alive = this.strands.filter((s) => s.alive)
    alive.sort((p, q) => (want.get(p.sid)!.i - want.get(q.sid)!.i) || p.k - q.k)
    const N = alive.length
    const Wg = L.vertical ? Math.min(40, Math.max(10, N * 0.24)) : Math.min(54, Math.max(12, N * 0.28))
    alive.forEach((st, idx) => {
      const g = N > 1 ? (idx + 0.5) / N - 0.5 : 0
      st.tau = 90 + 230 * (0.3 * st.u + 0.7 * (g + 0.5))
      const sheen = Math.max(0, 1 - Math.abs(g + 0.14) * 2.7)
      st.color = COLORS[Math.max(0, Math.min(COLORS.length - 1, Math.round(sheen * sheen * 6.2 + st.u * 2.2)))]
      this.target(st, L, want.get(st.sid)!.s, g, Wg)
    })
    for (const st of fresh) {
      st.cur.set(st.tgt)
      st.mid.set(st.tgt)
    }
    if (!this.o.animate) {
      for (const st of this.strands) {
        st.cur.set(st.tgt)
        st.mid.set(st.tgt)
        st.f = st.fm = st.alive ? 1 : 0
      }
      this.strands = this.strands.filter((s) => s.alive)
      this.tailA = this.tailAT
      this.tailB = this.tailBT
      this.draw()
      return
    }
    this.kick()
  }

  private target(st: Strand, L: RibbonLayout, src: { x: number; y: number; n: number }, g: number, Wg: number) {
    const out = st.tgt
    const V = L.vertical
    const P = (p: Pt, along: number, perp: number, i: number) => {
      out[i] = V ? p.x + perp : p.x + along
      out[i + 1] = V ? p.y + along : p.y + perp
    }
    const alongOf = (a: Pt, b: Pt) => (V ? b.y - a.y : b.x - a.x)
    const tail = (from: Pt, fo: number, t: Pt, i: number) => {
      const fan = g * Wg * 3.4 + st.v * 6
      const short = -st.u * 30
      const d = alongOf(from, t) + short
      const c = Math.max(Math.abs(d) * 0.5, 14)
      P(from, 0, fo, i)
      P(from, c, fo, i + 2)
      P(t, short - c * 0.5, fan * 0.5 + st.v * 8, i + 4)
      P(t, short, fan, i + 6)
    }
    const o0 = (src.n > 1 ? st.k / (src.n - 1) - 0.5 : 0) * Math.min(18, src.n * 0.9)
    const og = g * Wg
    const S: Pt = { x: src.x, y: src.y }
    let j: Pt = S
    let jo = o0
    if (V && L.trunk) {
      const d = L.trunk.y - S.y
      P(S, 0, o0, 0)
      P(S, d * 0.35, o0, 2)
      P(L.trunk, -d * 0.4, og, 4)
      P(L.trunk, 0, og, 6)
      j = L.trunk
      jo = og
    } else {
      for (let i = 0; i < 8; i += 2) P(S, 0, o0, i)
    }
    if (L.stylist) {
      const e = L.stylist.a
      const c = Math.max(Math.abs(alongOf(j, e)) * 0.55, 18)
      const eo = og * 0.8
      P(j, 0, jo, 8)
      P(j, c, jo, 10)
      P(e, -c, eo, 12)
      P(e, 0, eo, 14)
      const b = L.stylist.b
      const d3 = alongOf(e, b)
      P(e, 0, eo, 16)
      P(e, d3 / 3, eo, 18)
      P(b, -d3 / 3, eo, 20)
      P(b, 0, eo, 22)
      if (L.slot) {
        const z = L.slot
        const c4 = Math.max(Math.abs(alongOf(b, z)) * 0.55, 18)
        const zo = g * L.slotSpread
        P(b, 0, eo, 24)
        P(b, c4, eo, 26)
        P(z, -c4, zo, 28)
        P(z, 0, zo, 30)
      } else {
        tail(b, eo, L.tail2, 24)
      }
    } else {
      tail(j, jo, L.tail1, 8)
      for (let i = 16; i < 32; i += 2) {
        out[i] = out[14]
        out[i + 1] = out[15]
      }
    }
  }

  private kick() {
    if (this.dead || this.raf) return
    this.last = 0
    this.raf = requestAnimationFrame(this.tick)
  }

  private tick = (now: number) => {
    this.raf = 0
    if (this.dead) return
    const dt = this.last ? Math.min(now - this.last, 48) : 16
    this.last = now
    let active = false
    const fA = 1 - Math.exp(-dt / 260)
    this.tailA += (this.tailAT - this.tailA) * fA
    this.tailB += (this.tailBT - this.tailB) * fA
    let anyDead = false
    for (const s of this.strands) {
      const a1 = 1 - Math.exp(-dt / (s.tau * 0.55))
      const a2 = 1 - Math.exp(-dt / s.tau)
      const { cur, mid, tgt } = s
      for (let j = 0; j < 32; j++) {
        const m = (mid[j] += (tgt[j] - mid[j]) * a1)
        const c = (cur[j] += (m - cur[j]) * a2)
        if (c - tgt[j] > 0.06 || tgt[j] - c > 0.06) active = true
      }
      const ft = s.alive ? 1 : 0
      const b1 = 1 - Math.exp(-dt / (s.tauF * 0.5))
      const b2 = 1 - Math.exp(-dt / s.tauF)
      s.fm += (ft - s.fm) * b1
      s.f += (s.fm - s.f) * b2
      if (Math.abs(ft - s.f) > 0.003) active = true
      else {
        s.f = s.fm = ft
        if (!s.alive) anyDead = true
      }
    }
    if (anyDead) this.strands = this.strands.filter((s) => s.alive || s.f > 0)
    const idle = this.o.sway && this.strands.length > 0
    if (active) {
      this.clock += dt
      this.draw()
    } else if (idle && now - this.lastScroll > 160 && this.frameNo++ % this.o.swayEvery === 0) {
      this.clock += dt * this.o.swayEvery
      this.draw()
    }
    if ((active || idle) && this.visible && !document.hidden) this.raf = requestAnimationFrame(this.tick)
  }

  private draw() {
    const { ctx, len } = this
    const dpr = this.o.dpr
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, this.w, this.h)
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    const V = this.vertical
    const T = this.clock * 0.001
    const sway = this.o.sway
    for (const s of this.strands) {
      if (s.f < 0.004) continue
      const c = s.cur
      let total = 0
      for (let g = 0; g < 4; g++) {
        const i = g * 8
        const l = Math.hypot(c[i + 6] - c[i], c[i + 7] - c[i + 1])
        len[g] = l
        total += l
      }
      let remain = s.f * total
      ctx.beginPath()
      let started = false
      for (let g = 0; g < 4 && remain > 0.25; g++) {
        const l = len[g]
        if (l < 0.5) continue
        const frac = Math.min(1, remain / l)
        remain -= l
        const n = Math.max(2, Math.min(20, Math.ceil(l / 11)))
        const i = g * 8
        const tailK = g === 1 ? this.tailA : g === 3 ? this.tailB : 0
        const amp = sway && g !== 2
        for (let q = 0; q <= n; q++) {
          const t = (q / n) * frac
          const m = 1 - t
          const b0 = m * m * m
          const b1 = 3 * m * m * t
          const b2 = 3 * m * t * t
          const b3 = t * t * t
          let x = b0 * c[i] + b1 * c[i + 2] + b2 * c[i + 4] + b3 * c[i + 6]
          let y = b0 * c[i + 1] + b1 * c[i + 3] + b2 * c[i + 5] + b3 * c[i + 7]
          if (amp) {
            const env = (1 - tailK) * Math.sin(Math.PI * t) * 1.4 + tailK * t * t * 6
            const off = env * Math.sin(T * s.freq + s.phase + t * 2.4 + g)
            if (V) x += off
            else y += off
          }
          if (started) ctx.lineTo(x, y)
          else {
            ctx.moveTo(x, y)
            started = true
          }
        }
      }
      ctx.globalAlpha = s.alpha * Math.min(1, s.f * 6)
      ctx.strokeStyle = s.color
      ctx.lineWidth = s.w
      ctx.stroke()
    }
    ctx.globalAlpha = 1
  }
}
