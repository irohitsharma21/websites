'use client'

import { useEffect, useRef } from 'react'
import { Picture } from '@rohit/kit/picture'
import { prefersReducedMotion } from '@rohit/kit/reduced-motion'
import images from '@/content/images.json'
import s from './Care.module.css'

const CARE = [
  ['Combs, brushes, clips', 'Fifteen minutes in the UV cabinet after every client.'],
  ['Towels and capes', 'One client, one wash at 60 °C.'],
  ['Files and buffers', 'New for you. Take them home.'],
  ['Wax', 'One stick, one dip. Never back in the pot.'],
  ['Colour', 'Ammonia-free. Patch test 48 hours ahead, no charge.'],
  ['Massage oil', 'Cold-pressed, warmed to order.'],
] as const

// The UV lamp crosses the tools as the section crosses the screen: position is tied to scroll, not to a timer.
export default function Care() {
  const ref = useRef<HTMLElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (prefersReducedMotion()) {
      el.style.setProperty('--pn', '0.5')
      el.dataset.still = 'true'
      return
    }
    let raf = 0
    let seen = false
    const update = () => {
      raf = 0
      const r = el.getBoundingClientRect()
      const vh = window.innerHeight
      const p = Math.max(0, Math.min(1, (vh * 0.92 - r.top) / (r.height * 0.55 + vh * 0.5)))
      el.style.setProperty('--pn', p.toFixed(4))
    }
    const onScroll = () => {
      if (seen && !raf) raf = requestAnimationFrame(update)
    }
    const io = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting
      if (seen) onScroll()
    })
    io.observe(el)
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    update()
    return () => {
      io.disconnect()
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      cancelAnimationFrame(raf)
    }
  }, [])

  return (
    <section className={s.care} id="care" aria-labelledby="care-h" ref={ref}>
      <div className={s.stage}>
        <Picture img={images['tools-day']} alt="Hairdressing scissors and sectioning clips laid out on a black mat" sizes="(min-width: 900px) 58vw, 100vw" className={s.pic} />
        <Picture img={images['tools-uv']} alt="" sizes="(min-width: 900px) 58vw, 100vw" className={`${s.pic} ${s.uv}`} />
        <span className={s.track} aria-hidden="true">
          <span className={s.lamp} />
        </span>
      </div>
      <div className={s.text}>
        <h2 id="care-h">What touches you is clean.</h2>
        <ul className={s.list}>
          {CARE.map(([t, d], i) => (
            <li key={t} style={{ ['--i' as string]: i }}>
              <strong>{t}</strong>
              <span>{d}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
