'use client'
// After "Back" in the sample viewer: scroll this page to where the visitor left it.
import { useEffect } from 'react'
import { PLACE_KEY, readPlace } from './place'

export function ReturnPlace() {
  useEffect(() => {
    const p = readPlace()
    if (!p?.go || p.path !== location.pathname + location.search) return
    try {
      sessionStorage.removeItem(PLACE_KEY)
    } catch {}
    if (!(p.y > 0)) return
    let frame = 0
    let tries = 0
    let held = 0
    const stop = () => {
      cancelAnimationFrame(frame)
      for (const ev of ['wheel', 'touchstart', 'keydown', 'pointerdown'] as const) window.removeEventListener(ev, stop)
    }
    const step = () => {
      const reach = document.documentElement.scrollHeight - window.innerHeight
      if (reach >= p.y - 2) {
        window.scrollTo({ top: p.y, behavior: 'instant' })
        if (++held >= 4) return stop() // held for a few frames, in case the page is still settling
      } else if (++tries > 240) return stop() // the page never grew that tall: leave it at the top
      frame = requestAnimationFrame(step)
    }
    // the visitor's own scrolling always wins
    for (const ev of ['wheel', 'touchstart', 'keydown', 'pointerdown'] as const) window.addEventListener(ev, stop, { passive: true, once: true })
    frame = requestAnimationFrame(step)
    return stop
  }, [])
  return null
}
