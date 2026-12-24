// The ring renders here, off the main thread, so reading and scrolling never wait for the 3D.
import { createRingScene, type RingApi } from './scene'

const ctx = self as unknown as { postMessage(m: unknown): void; onmessage: ((e: MessageEvent) => void) | null }
let api: RingApi | null = null
let queue: { type: string; [k: string]: unknown }[] = []

function apply(m: { type: string; [k: string]: unknown }) {
  if (!api) return
  switch (m.type) {
    case 'design': api.setDesign(m.design as never); break
    case 'engraving': api.setEngraving(m.bitmap as ImageBitmap); break
    case 'pose': api.setPose(m.pose as never, Boolean(m.immediate)); break
    case 'size': api.setSize(m.w as number, m.h as number); break
    case 'dragStart': api.dragStart(); break
    case 'dragBy': api.dragBy(m.rad as number); break
    case 'dragEnd': api.dragEnd(); break
    case 'kick': api.kick(m.rad as number); break
    case 'start': api.start(); break
    case 'stop': api.stop(); break
    case 'dispose': api.dispose(); api = null; break
  }
}

ctx.onmessage = (e: MessageEvent) => {
  const m = e.data as { type: string; [k: string]: unknown }
  if (m.type === 'init') {
    createRingScene(m.canvas as OffscreenCanvas, { ...(m.opts as { quality: 'mid' | 'high'; envUrl: string; dpr: number }), onFirstFrame: () => ctx.postMessage({ type: 'first' }) })
      .then((r) => {
        api = r
        for (const q of queue) apply(q)
        queue = []
        ctx.postMessage({ type: 'ready' })
      })
      .catch((err) => ctx.postMessage({ type: 'error', message: String(err) }))
    return
  }
  if (!api) queue.push(m)
  else apply(m)
}
