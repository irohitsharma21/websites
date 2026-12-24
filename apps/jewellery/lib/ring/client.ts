'use client'
// Starts the ring: in a worker with an OffscreenCanvas where the browser can, on the main thread otherwise.
import type { Design } from '../design'
import { displayFamily, drawEngraving } from './engrave'
import type { Pose, RingApi } from './scene'

export interface ClientOptions {
  quality: 'mid' | 'high'
  envUrl: string
  sampleEngraving: string
  onFirstFrame: () => void
  onError: () => void
}
export type RingClient = Omit<RingApi, 'setEngraving' | 'renderNow'>

export async function createRing(canvas: HTMLCanvasElement, opts: ClientOptions): Promise<RingClient> {
  const dpr = window.devicePixelRatio || 1
  const family = displayFamily()
  let engraved = ''
  const lettering = async (d: Design, send: (c: HTMLCanvasElement) => void) => {
    const text = d.engraving.trim() || opts.sampleEngraving
    if (text === engraved) return
    engraved = text
    try {
      await document.fonts.load(`500 54px ${family}`, text)
    } catch {
      /* draw with the fallback face */
    }
    if (engraved === text) send(drawEngraving(text, family))
  }

  const offscreen = typeof Worker !== 'undefined' && typeof canvas.transferControlToOffscreen === 'function' && typeof createImageBitmap === 'function'
  if (offscreen) {
    const worker = new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' })
    const off = canvas.transferControlToOffscreen()
    worker.onmessage = (e: MessageEvent) => {
      const m = e.data as { type: string }
      if (m.type === 'first') opts.onFirstFrame()
      if (m.type === 'error') opts.onError()
    }
    worker.onerror = () => opts.onError()
    worker.postMessage({ type: 'init', canvas: off, opts: { quality: opts.quality, envUrl: new URL(opts.envUrl, window.location.href).href, dpr } }, [off])
    const post = (m: Record<string, unknown>, transfer: Transferable[] = []) => worker.postMessage(m, transfer)
    return {
      setDesign(d) {
        post({ type: 'design', design: d })
        void lettering(d, (c) => {
          createImageBitmap(c, { imageOrientation: 'flipY' }).then((bitmap) => post({ type: 'engraving', bitmap }, [bitmap]))
        })
      },
      setPose: (pose: Pose, immediate?: boolean) => post({ type: 'pose', pose, immediate }),
      setSize: (w, h) => post({ type: 'size', w, h }),
      dragStart: () => post({ type: 'dragStart' }),
      dragBy: (rad) => post({ type: 'dragBy', rad }),
      dragEnd: () => post({ type: 'dragEnd' }),
      kick: (rad) => post({ type: 'kick', rad }),
      start: () => post({ type: 'start' }),
      stop: () => post({ type: 'stop' }),
      dispose() {
        post({ type: 'dispose' })
        window.setTimeout(() => worker.terminate(), 200)
      },
    }
  }

  const { createRingScene } = await import('./scene')
  const api = await createRingScene(canvas, { quality: opts.quality, envUrl: opts.envUrl, dpr, onFirstFrame: opts.onFirstFrame })
  return {
    ...api,
    setDesign(d) {
      api.setDesign(d)
      void lettering(d, (c) => api.setEngraving(c))
    },
  }
}
