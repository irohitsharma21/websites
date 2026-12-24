// The barbell, drawn off the page's own thread. The page sends where the bar is; this draws it.
import type { BarView, PlateState } from './barbell3d'
import type { Geom } from './load'

export type ToBar =
  | { t: 'start'; canvas: OffscreenCanvas; env: string; dpr: number; mapSize: number; warm: number[]; faces: Record<number, ImageBitmap> }
  | { t: 'geom'; g: Geom; w: number; h: number }
  | { t: 'draw'; s: [number, number, number, PlateState[]]; dt: number }
  | { t: 'puff'; p: [number, number, number, number] }
  | { t: 'rest'; on: boolean }
export type FromBar = { t: 'can'; gl: boolean; soft: boolean } | { t: 'ready' } | { t: 'fail' } | { t: 'slow' }

const me = self as unknown as { postMessage(m: FromBar): void; onmessage: ((e: MessageEvent<ToBar>) => void) | null; requestAnimationFrame(f: (n: number) => void): number; cancelAnimationFrame(id: number): void }

let view: BarView | null = null
let state: [number, number, number, PlateState[]] | null = null
let owed = 0
let queued = false
let got = 0
let drawn = 0
let raf = 0
let last = 0

// Several positions can arrive while one frame is being drawn: only the newest is worth drawing.
const next = new MessageChannel()
next.port1.onmessage = () => {
  queued = false
  if (!view || !state) return
  view.render(...state, Math.min(0.05, owed))
  owed = 0
  drawn++
  if (got > 90 && got < 200 && drawn < got * 0.4) {
    got = 1e9
    me.postMessage({ t: 'slow' })
  }
}
const drift = (now: number) => {
  raf = me.requestAnimationFrame(drift)
  if (view && state) view.render(...state, Math.min(0.034, Math.max(0.001, (now - last) / 1000)))
  last = now
}

me.onmessage = async ({ data: m }) => {
  if (m.t === 'draw') {
    if (raf) me.cancelAnimationFrame(raf)
    raf = 0
    state = m.s
    owed += m.dt
    got++
    if (!queued) {
      queued = true
      next.port2.postMessage(0)
    }
  } else if (m.t === 'puff') view?.puff(...m.p)
  else if (m.t === 'geom') view?.setGeom(m.g, m.w, m.h)
  else if (m.t === 'rest') {
    if (raf) me.cancelAnimationFrame(raf)
    raf = 0
    if (m.on) {
      last = performance.now()
      raf = me.requestAnimationFrame(drift)
    }
  } else {
    try {
      const { createBarView } = await import('./barbell3d')
      view = await createBarView(m.canvas, m)
      me.postMessage({ t: 'ready' })
    } catch {
      me.postMessage({ t: 'fail' })
    }
  }
}

let gl = false
let soft = false
try {
  const x = new OffscreenCanvas(1, 1).getContext('webgl2')
  if (x) {
    const info = x.getExtension('WEBGL_debug_renderer_info')
    gl = true
    soft = /swiftshader|llvmpipe|software|basic render/i.test(info ? String(x.getParameter(info.UNMASKED_RENDERER_WEBGL)) : '')
    x.getExtension('WEBGL_lose_context')?.loseContext()
  }
} catch {
  gl = false
}
me.postMessage({ t: 'can', gl, soft })
