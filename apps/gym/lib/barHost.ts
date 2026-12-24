// Starts the 3D barbell: in a worker where the browser can draw WebGL from one, on the page otherwise.
// Resolves to null when this device should keep the flat bar.
import type { BarView } from './barbell3d'
import type { FromBar, ToBar } from './bar.worker'
import { drawFace } from './face'
import { PLATES } from './load'

const breath = () => new Promise<void>((r) => setTimeout(r, 0))

async function makeFaces(family: string): Promise<Record<number, ImageBitmap>> {
  const out: Record<number, ImageBitmap> = {}
  for (const kg of PLATES) {
    await breath()
    const c = document.createElement('canvas')
    c.width = c.height = 512
    drawFace(c.getContext('2d')!, kg, family)
    out[kg] = await createImageBitmap(c)
  }
  return out
}
/** A software renderer would draw the bar on the CPU and stall the page: those machines get the flat bar. */
function pageCanDraw(): boolean {
  try {
    const gl = document.createElement('canvas').getContext('webgl2')
    if (!gl) return false
    const info = gl.getExtension('WEBGL_debug_renderer_info')
    const name = info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : ''
    gl.getExtension('WEBGL_lose_context')?.loseContext()
    return !/swiftshader|llvmpipe|software|basic render/i.test(name)
  } catch {
    return false
  }
}

export async function startBar(canvas: HTMLCanvasElement, opts: { family: string; dpr: number; mapSize: number; warm: number[]; onLost: () => void }): Promise<BarView | null> {
  const { family, onLost, ...rest } = opts
  const env = new URL('/env/studio.hdr', location.href).href
  if (typeof Worker !== 'undefined' && typeof OffscreenCanvas !== 'undefined' && 'transferControlToOffscreen' in canvas) {
    const w = new Worker(new URL('./bar.worker.ts', import.meta.url), { type: 'module' })
    const post = (m: ToBar, move: Transferable[] = []) => w.postMessage(m, move)
    const hear = (want: FromBar['t'][]) =>
      new Promise<FromBar | null>((ok) => {
        w.onerror = () => ok(null)
        w.onmessage = (e: MessageEvent<FromBar>) => want.includes(e.data.t) && ok(e.data)
      })
    const can = await hear(['can'])
    if (can?.t === 'can' && can.gl) {
      if (can.soft) return w.terminate(), null
      const faces = await makeFaces(family)
      const off = canvas.transferControlToOffscreen()
      const ready = hear(['ready', 'fail'])
      post({ t: 'start', canvas: off, env, faces, ...rest }, [off, ...Object.values(faces)])
      if ((await ready)?.t !== 'ready') return w.terminate(), null
      w.onmessage = (e: MessageEvent<FromBar>) => e.data.t === 'slow' && onLost()
      w.onerror = null
      return {
        setGeom: (g, width, height) => post({ t: 'geom', g, w: width, h: height }),
        render: (yc, D, T, plates, dt) => post({ t: 'draw', s: [yc, D, T, plates], dt }),
        puff: (...p) => post({ t: 'puff', p }),
        rest: (on) => post({ t: 'rest', on }),
        dispose: () => w.terminate(),
      }
    }
    w.terminate()
  }
  if (!pageCanDraw()) return null
  const [m, faces] = await Promise.all([import('./barbell3d'), makeFaces(family)])
  return m.createBarView(canvas, { env, faces, ...rest })
}
