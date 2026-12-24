'use client'
import { useEffect, useState } from 'react'

/** low: weak phone, data saver, or no real GPU. mid: ordinary phone/tablet. high: laptop/desktop class. */
export type Quality = 'low' | 'mid' | 'high'

export interface WebGLInfo {
  supported: boolean
  renderer: string
  /** True when WebGL is drawn by the CPU (SwiftShader, llvmpipe…) — treat as "no WebGL". */
  software: boolean
}

let cachedGl: WebGLInfo | null = null

export function webglInfo(): WebGLInfo {
  if (cachedGl) return cachedGl
  if (typeof document === 'undefined') return { supported: false, renderer: '', software: false }
  let info: WebGLInfo = { supported: false, renderer: '', software: false }
  try {
    const canvas = document.createElement('canvas')
    const gl = (canvas.getContext('webgl2') || canvas.getContext('webgl')) as WebGLRenderingContext | null
    if (gl) {
      const ext = gl.getExtension('WEBGL_debug_renderer_info')
      const renderer = String(ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER))
      info = { supported: true, renderer, software: /swiftshader|llvmpipe|software|basic render/i.test(renderer) }
      gl.getExtension('WEBGL_lose_context')?.loseContext()
    }
  } catch {
    /* keep unsupported */
  }
  cachedGl = info
  return info
}

/** Decide once per visit how heavy the page may be. `?q=low|mid|high` overrides it for testing. */
export function detectQuality(): Quality {
  if (typeof window === 'undefined') return 'mid'
  const forced = new URLSearchParams(window.location.search).get('q')
  if (forced === 'low' || forced === 'mid' || forced === 'high') return forced
  const nav = navigator as Navigator & {
    deviceMemory?: number
    connection?: { saveData?: boolean; effectiveType?: string }
  }
  if (nav.connection?.saveData) return 'low'
  const gl = webglInfo()
  if (!gl.supported || gl.software) return 'low'
  const mem = nav.deviceMemory ?? 8
  const cores = nav.hardwareConcurrency ?? 8
  if (mem <= 2 || cores <= 4) return 'low'
  const coarse = window.matchMedia('(pointer: coarse)').matches
  const slowNet = /(^|-)(2g|3g)$/.test(nav.connection?.effectiveType ?? '')
  if (coarse || mem <= 4 || slowNet) return 'mid'
  return 'high'
}

/** null until mounted (so server and first client render agree), then the detected level. */
export function useQuality(): Quality | null {
  const [q, setQ] = useState<Quality | null>(null)
  useEffect(() => setQ(detectQuality()), [])
  return q
}
