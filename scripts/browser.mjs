// Launch the real, installed Google Chrome with GPU rendering (not the bundled test browser, not SwiftShader).
import { chromium } from 'playwright'

export const GPU_ARGS = ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--enable-gpu-rasterization', '--hide-scrollbars', '--mute-audio']

export async function launchChrome({ headed = false, extraArgs = [] } = {}) {
  return chromium.launch({
    channel: 'chrome',
    headless: !headed,
    args: [...GPU_ARGS, ...(headed ? ['--window-position=40,40'] : []), ...extraArgs],
  })
}

export const VIEWPORTS = {
  390: { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true, userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 7a) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36' },
  768: { width: 768, height: 1024, deviceScaleFactor: 1, isMobile: true, hasTouch: true },
  1440: { width: 1440, height: 900, deviceScaleFactor: 1 },
  1920: { width: 1920, height: 1080, deviceScaleFactor: 1 },
}

/** Runs in the page: which GPU draws WebGL. */
export function readWebGL() {
  try {
    const c = document.createElement('canvas')
    const gl = c.getContext('webgl2') || c.getContext('webgl')
    if (!gl) return { supported: false, renderer: 'none', software: false }
    const ext = gl.getExtension('WEBGL_debug_renderer_info')
    const renderer = String(ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER))
    return { supported: true, renderer, software: /swiftshader|llvmpipe|software/i.test(renderer) }
  } catch (e) {
    return { supported: false, renderer: String(e), software: false }
  }
}

// Shift the page's clock so a sample that follows the time of day is pictured in opening hours. Time still runs.
// --clock 10:40 means that time today, in India.
export async function shiftClock(context, hhmm) {
  if (!hhmm) return
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date())
  const offset = Date.parse(`${today}T${hhmm}:00+05:30`) - Date.now()
  await context.addInitScript((by) => {
    const Real = Date
    globalThis.Date = class extends Real {
      constructor(...a) { if (a.length) super(...a); else super(Real.now() + by) }
      static now() { return Real.now() + by }
    }
  }, offset)
}
