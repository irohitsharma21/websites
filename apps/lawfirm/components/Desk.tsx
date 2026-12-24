'use client'
import { useEffect, useRef, useState } from 'react'
import s from './desk.module.css'

/** The poster's subject. A still shows at once; the live scene replaces it after first paint. */
export function Desk() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const [live, setLive] = useState(false)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let stop: (() => void) | undefined
    let dead = false
    const start = async () => {
      try {
        const probe = document.createElement('canvas')
        if (!(probe.getContext('webgl2') || probe.getContext('webgl'))) return
        const { mountDesk } = await import('./deskScene')
        if (dead || !canvas.current) return
        const nav = navigator as Navigator & { deviceMemory?: number }
        const low = (nav.hardwareConcurrency ?? 8) <= 4 || (nav.deviceMemory ?? 8) <= 4
        await document.fonts.ready
        stop = mountDesk(canvas.current, { low, family: getComputedStyle(document.body).fontFamily, onReady: () => setLive(true) })
      } catch {
        /* the still poster stays */
      }
    }
    // after the page has loaded and the letters have been set
    let idle = 0
    const later = () => {
      idle = window.setTimeout(start, 900)
    }
    if (document.readyState === 'complete') later()
    else window.addEventListener('load', later, { once: true })
    return () => {
      dead = true
      window.removeEventListener('load', later)
      window.clearTimeout(idle)
      stop?.()
    }
  }, [])

  return (
    <div className={s.stage} data-live={live || undefined} aria-hidden="true">
      <picture>
        <source media="(min-width: 44rem)" srcSet="/img/desk-wide.webp" width={1400} height={1050} />
        <img className={s.still} src="/img/desk-tall.webp" width={1000} height={1000} alt="" decoding="async" fetchPriority="high" />
      </picture>
      <canvas ref={canvas} className={s.canvas} />
    </div>
  )
}
