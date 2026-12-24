'use client'
// Interlude: the wheel rolls in across the yellow floor as the page scrolls (its turn matches the distance it
// travels), stops, and the five nuts are tightened in star order.
import { useEffect, useRef, useState } from 'react'
import { prefersReducedMotion } from '@rohit/kit/reduced-motion'
import s from './Torque.module.css'

const ORDER = [0, 2, 4, 1, 3] // star pattern
const clamp = (v: number) => Math.min(1, Math.max(0, v))

export function Torque() {
  const root = useRef<HTMLElement>(null)
  const wheel = useRef<HTMLDivElement>(null)
  const words = useRef<HTMLParagraphElement>(null)
  const [done, setDone] = useState(0)

  useEffect(() => {
    const el = root.current, wh = wheel.current, wd = words.current
    const lane = wh?.parentElement
    if (!el || !wh || !wd || !lane) return
    if (prefersReducedMotion()) {
      setDone(5)
      return
    }
    let raf = 0, visible = false, last = -1, shown = -1
    const tick = () => {
      raf = requestAnimationFrame(tick)
      if (!visible) return
      const r = lane.getBoundingClientRect()
      const vh = window.innerHeight
      // 0 when the middle of the wheel's lane is at the bottom edge of the screen, 1 when it is at the top
      const t = clamp(1 - (r.top + r.height * 0.55) / vh)
      if (t === last) return
      last = t
      const roll = 1 - clamp(t / 0.4)
      const e = roll * roll
      const size = wh.offsetWidth
      const dx = -e * (window.innerWidth * 0.5 + size)
      // a wheel that rolls without slipping turns by distance / radius; the tyre is 0.47 of the picture wide
      const turn = (dx / (size * 0.47)) * (180 / Math.PI)
      wh.style.transform = `translate3d(${dx.toFixed(1)}px, 0, 0) rotate(${turn.toFixed(2)}deg)`
      wd.style.transform = `translate3d(${(10 - t * 40).toFixed(2)}%, 0, 0)`
      const n = Math.round(clamp((t - 0.42) / 0.2) * 5)
      if (n !== shown) {
        shown = n
        setDone(n)
      }
    }
    const io = new IntersectionObserver(([en]) => {
      visible = en.isIntersecting
    })
    io.observe(el)
    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
    }
  }, [])

  return (
    <section ref={root} className={s.torque} aria-labelledby="torque-h">
      <p ref={words} className={s.words} aria-hidden>
        Torqued by hand. Torqued by hand.
      </p>
      <div className={s.lane}>
        <div ref={wheel} className={s.wheel}>
          <img src="/parts/face.webp" width={880} height={880} alt="The wheel seen square on: five twin spokes and five wheel nuts" loading="lazy" decoding="async" />
          <span className={s.nuts} aria-hidden>
            {ORDER.map((slot, k) => (
              <i key={slot} className={s.nut} data-on={done > k} style={{ rotate: `${slot * 72}deg` }}>
                <b />
              </i>
            ))}
          </span>
        </div>
      </div>
      <div className={s.copy}>
        <h2 id="torque-h" className={`display ${s.h}`}>
          <span className={s.count}>{done}/5</span> nuts, star order
        </h2>
        <p className={s.line}>Torque wrench set to your car maker&rsquo;s figure. Never the air gun. Checked again after the 3 km test drive.</p>
      </div>
    </section>
  )
}
