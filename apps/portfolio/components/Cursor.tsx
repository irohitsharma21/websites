'use client'
import { useEffect, useRef } from 'react'
import c from './Cursor.module.css'

/** On a mouse, the pointer says what a picture will do: anything with data-cursor="Open" grows a white disc with that word. */
export default function Cursor() {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = ref.current!
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return
    let x = 0
    let y = 0
    let tx = 0
    let ty = 0
    let raf = 0
    let on = false
    let started = false
    const step = () => {
      x += (tx - x) * 0.24
      y += (ty - y) * 0.24
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.3 ? requestAnimationFrame(step) : 0
    }
    const set = (t: Element | null) => {
      const hit = t instanceof Element ? t.closest<HTMLElement>('[data-cursor]') : null
      const next = !!hit
      if (hit) el.dataset.word = hit.dataset.cursor || 'Open'
      if (next !== on) {
        on = next
        el.toggleAttribute('data-on', on)
      }
    }
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      tx = e.clientX
      ty = e.clientY
      if (!started) {
        started = true
        x = tx
        y = ty
      }
      set(e.target as Element)
      if (!raf) raf = requestAnimationFrame(step)
    }
    const out = () => set(null)
    const scroll = () => set(document.elementFromPoint(tx, ty))
    window.addEventListener('pointermove', move, { passive: true })
    window.addEventListener('scroll', scroll, { passive: true })
    document.documentElement.addEventListener('pointerleave', out)
    window.addEventListener('ira:open', out)
    return () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('scroll', scroll)
      document.documentElement.removeEventListener('pointerleave', out)
      window.removeEventListener('ira:open', out)
      cancelAnimationFrame(raf)
    }
  }, [])
  return (
    <div className={c.cursor} ref={ref} aria-hidden="true">
      <span />
    </div>
  )
}
