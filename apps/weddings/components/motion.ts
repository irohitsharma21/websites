'use client'
import { useEffect, useRef, useState, type RefObject } from 'react'
import { prefersReducedMotion } from '@rohit/kit/reduced-motion'

/**
 * Gives everything marked [data-swing] inside `root` the weight of a hanging thing: a damped pendulum per piece
 * (longer pieces swing slower), a second joint for the lower half of a garland, a little moving air, and a push
 * from the pointer, a finger or a scroll. Runs only while the stage is on screen.
 */
export function useSwing(root: RefObject<HTMLElement | null>, key: unknown) {
  useEffect(() => {
    const host = root.current
    if (!host || prefersReducedMotion()) return
    type Piece = { el: HTMLElement; lo: HTMLElement | null; x: number; k: number; a: number; va: number; b: number; vb: number }
    let pieces: Piece[] = []
    const collect = () => {
      pieces = Array.from(host.querySelectorAll<HTMLElement | SVGElement>('[data-swing]'))
        .filter((el) => el.getBoundingClientRect().width > 1)
        .map((node) => {
          const el = node as HTMLElement
          const r = el.getBoundingClientRect()
          const lo = el.querySelector<HTMLElement>('b')
          const len = Math.max(50, r.height + (lo ? lo.offsetHeight : 0))
          return { el, lo, x: r.left + r.width / 2, k: 2100 / len, a: (Math.random() - 0.5) * 0.16, va: 0, b: 0, vb: 0 }
        })
    }
    collect()
    if (!pieces.length) return
    let raf = 0
    let last = performance.now()
    let px = -1e5
    let lastX: number | null = null
    let push = 0
    let gust = 0
    let lastScroll = window.scrollY
    let visible = true
    const onMove = (e: PointerEvent) => {
      if (lastX != null) push += e.clientX - lastX
      lastX = e.clientX
      px = e.clientX
    }
    const onOut = () => {
      lastX = null
    }
    const onScroll = () => {
      const y = window.scrollY
      gust += (y - lastScroll) * 0.02
      lastScroll = y
    }
    const tick = (now: number) => {
      const dt = Math.min(0.034, (now - last) / 1000)
      last = now
      const t = now / 1000
      const p = Math.max(-70, Math.min(70, push))
      push = 0
      for (const it of pieces) {
        const d = (it.x - px) / 170
        const near = Math.exp(-d * d)
        const air = 0.22 * Math.sin(t * 0.8 + it.x * 0.006) + 0.13 * Math.sin(t * 1.9 + it.x * 0.013)
        const acc = -it.k * it.a - 1.05 * it.va + air + p * near * 0.26 + gust
        it.va += acc * dt
        it.a = Math.max(-0.3, Math.min(0.3, it.a + it.va * dt))
        it.el.style.transform = `rotate(${(it.a * 57.3).toFixed(2)}deg)`
        if (it.lo) {
          const accB = -30 * it.b - 3 * it.vb - acc * 0.6
          it.vb += accB * dt
          it.b = Math.max(-0.45, Math.min(0.45, it.b + it.vb * dt))
          it.lo.style.transform = `rotate(${(it.b * 57.3).toFixed(2)}deg)`
        }
      }
      gust *= 0.86
      raf = visible ? requestAnimationFrame(tick) : 0
    }
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting && !document.hidden
      if (visible && !raf) {
        last = performance.now()
        raf = requestAnimationFrame(tick)
      }
    })
    io.observe(host)
    let resizeT = 0
    const onResize = () => {
      window.clearTimeout(resizeT)
      resizeT = window.setTimeout(collect, 200)
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerout', onOut, { passive: true })
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onResize)
    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
      window.clearTimeout(resizeT)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerout', onOut)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onResize)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])
}

/** A number that runs to its new value instead of jumping (used for the big rupee totals). */
export function useTween(target: number, ms = 520): number {
  const [value, setValue] = useState(target)
  const from = useRef(target)
  const current = useRef(target)
  useEffect(() => {
    if (prefersReducedMotion() || current.current === target) {
      current.current = target
      setValue(target)
      return
    }
    from.current = current.current
    const start = performance.now()
    let raf = 0
    const step = (now: number) => {
      const p = Math.min(1, (now - start) / ms)
      const eased = 1 - Math.pow(1 - p, 4)
      current.current = from.current + (target - from.current) * eased
      setValue(current.current)
      if (p < 1) raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [target, ms])
  return value
}

/** True once the element has been on screen. */
export function useSeen<T extends Element>(margin = '0px 0px -20% 0px'): [RefObject<T | null>, boolean] {
  const ref = useRef<T | null>(null)
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (typeof IntersectionObserver === 'undefined') {
      setSeen(true)
      return
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setSeen(true)
          io.disconnect()
        }
      },
      { rootMargin: margin },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [margin])
  return [ref, seen]
}
