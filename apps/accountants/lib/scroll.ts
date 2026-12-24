'use client'
import { useEffect, useRef, useState } from 'react'

/** Calls back (at most once a frame) with how far the page has scrolled into a tall element. */
export function onScrollThrough(el: HTMLElement, cb: (px: number, max: number) => void): () => void {
  let raf = 0
  const run = () => {
    raf = 0
    const r = el.getBoundingClientRect()
    const max = Math.max(1, r.height - window.innerHeight)
    cb(Math.min(max, Math.max(0, -r.top)), max)
  }
  const ask = () => {
    if (!raf) raf = requestAnimationFrame(run)
  }
  window.addEventListener('scroll', ask, { passive: true })
  window.addEventListener('resize', ask)
  run()
  return () => {
    window.removeEventListener('scroll', ask)
    window.removeEventListener('resize', ask)
    if (raf) cancelAnimationFrame(raf)
  }
}

/** True once the element has come into view (stays true). */
export function useSeen<T extends Element>(margin = '0px 0px -18% 0px') {
  const ref = useRef<T | null>(null)
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el || seen) return
    if (!('IntersectionObserver' in window)) {
      setSeen(true)
      return
    }
    const io = new IntersectionObserver(
      (es) => {
        if (es.some((e) => e.isIntersecting)) {
          setSeen(true)
          io.disconnect()
        }
      },
      { rootMargin: margin },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [margin, seen])
  return [ref, seen] as const
}
