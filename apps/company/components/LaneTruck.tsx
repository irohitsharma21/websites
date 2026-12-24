'use client'
import Link from 'next/link'
import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { cities, cityById, route } from '@/content/network'
import Arrow from './Arrow'
import Mark from './Mark'
import ui from './ui.module.css'
import s from './LaneTruck.module.css'

const WHEEL = 1 / 8.4 // wheel diameter as a share of the drawing's width
// how wide a name is set in capitals, in ordinary letters: M and O are broad, I is thin
const BROAD: Record<string, number> = { M: 1.36, W: 1.5, O: 1.2, G: 1.16, D: 1.1, N: 1.12, H: 1.1, U: 1.06, V: 1.06, I: 0.5, L: 0.84, J: 0.86, ' ': 0.4 }
const measure = (name: string) => [...name.toUpperCase()].reduce((n, c) => n + (BROAD[c] ?? 1), 0)
const easeOut = (x: number) => 1 - Math.pow(1 - x, 3)
const easeIn = (x: number) => x * x * x

/** The enquiry as a picture: the truck drives in with the scroll, lettered with the lane the visitor picks. */
export default function LaneTruck() {
  const [from, setFrom] = useState('ludhiana')
  const [to, setTo] = useState('kanpur')
  const [shown, setShown] = useState({ from: 'ludhiana', to: 'kanpur' })
  const r = useMemo(() => route(from, to), [from, to])
  const stage = useRef<HTMLDivElement | null>(null)
  const truck = useRef<HTMLDivElement | null>(null)
  const [painted, setPainted] = useState(false)
  const drive = useRef<((swap: () => void) => void) | null>(null)

  useEffect(() => {
    const el = stage.current!
    const tr = truck.current!
    // the lettering waits for the truck it is painted on; fetched two screens early
    const pic = tr.querySelector('img')!
    const ready = () => setPainted(true)
    if (pic.complete && pic.naturalWidth) ready()
    else pic.addEventListener('load', ready, { once: true })
    const near = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        near.disconnect()
        tr.querySelectorAll('img').forEach((i) => (i.loading = 'eager'))
      },
      { rootMargin: '250% 0px' },
    )
    near.observe(el)
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return () => near.disconnect()
    const rims = [...tr.querySelectorAll<HTMLElement>('[data-rim]')]
    let raf = 0
    let trip: { t0: number; swap: (() => void) | null } | null = null
    const frame = (now: number) => {
      raf = 0
      const box = el.getBoundingClientRect()
      const vh = window.innerHeight
      if (box.top > vh * 1.2 || box.bottom < -200) {
        if (trip?.swap) trip.swap()
        trip = null
        return
      }
      const w = tr.offsetWidth
      const room = (box.width + w) / 2 + 24
      // in from the left as the stage rises: parked once the whole truck is on screen
      const p = Math.max(0, Math.min(1, (vh - box.top) / (box.height * 1.12)))
      let x = -(1 - easeOut(p)) * room
      if (trip) {
        const u = (now - trip.t0) / 1500
        if (u < 0.42) x += easeIn(u / 0.42) * (room - x)
        else {
          trip.swap?.()
          trip.swap = null
          x -= (1 - easeOut(Math.min(1, (u - 0.42) / 0.58))) * (room + x)
        }
        if (u >= 1) trip = null
      }
      tr.style.transform = `translate3d(${x.toFixed(1)}px,0,0)`
      const turn = ((x / (Math.PI * WHEEL * w)) * 360).toFixed(1)
      for (const q of rims) q.style.transform = `rotate(${turn}deg)`
      if (trip) raf = requestAnimationFrame(frame)
    }
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(frame)
    }
    drive.current = (swap) => {
      const parked = trip === null
      trip = { t0: parked ? performance.now() : trip!.t0, swap }
      if (!parked && performance.now() - trip.t0 > 630) trip.t0 = performance.now()
      kick()
    }
    window.addEventListener('scroll', kick, { passive: true })
    window.addEventListener('resize', kick)
    kick()
    return () => {
      drive.current = null
      near.disconnect()
      window.removeEventListener('scroll', kick)
      window.removeEventListener('resize', kick)
      cancelAnimationFrame(raf)
    }
  }, [])

  function pick(a: string, b: string) {
    setFrom(a)
    setTo(b)
    if (a === b) return
    const swap = () => setShown({ from: a, to: b })
    if (drive.current) drive.current(swap)
    else swap()
  }

  const a = cityById[shown.from].name
  const b = cityById[shown.to].name
  return (
    <section className={s.close} aria-labelledby="h-close">
      <h2 id="h-close" className={s.title}>
        Tell us <span>the lane.</span>
      </h2>
      <div className={s.stage} ref={stage} aria-hidden="true">
        <div className={s.truck} ref={truck} data-painted={painted || undefined}>
          <picture>
            <source srcSet="/truck/truck-900.avif 900w, /truck/truck-1800.avif 1800w" sizes="(min-width: 900px) 76vw, 96vw" type="image/avif" />
            <img src="/truck/truck-1800.webp" alt="" width={1800} height={801} loading="lazy" decoding="async" />
          </picture>
          <span className={s.side} style={{ '--n': Math.max(measure(a), measure(b) + 1.45) } as CSSProperties}>
            <b>{a}</b>
            <b className={s.dest}>
              <svg viewBox="0 0 24 24">
                <path d="M1 12h20M13 4l8 8-8 8" />
              </svg>
              {b}
            </b>
          </span>
          <span className={s.door}>
            <Mark />
          </span>
          <img data-rim className={`${s.rim} ${s.front}`} src="/truck/rim.webp" alt="" width={240} height={240} loading="lazy" decoding="async" />
          <img data-rim className={`${s.rim} ${s.rear}`} src="/truck/rim.webp" alt="" width={240} height={240} loading="lazy" decoding="async" />
        </div>
      </div>
      <div className={s.road}>
        <div className={`${ui.frame} ${s.controls}`}>
          <div className={s.pickers}>
            <div className={ui.field}>
              <label htmlFor="lane-from">From</label>
              <select id="lane-from" className={ui.input} value={from} onChange={(e) => pick(e.target.value, to)}>
                {cities.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div className={ui.field}>
              <label htmlFor="lane-to">To</label>
              <select id="lane-to" className={ui.input} value={to} onChange={(e) => pick(from, e.target.value)}>
                {cities.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <p className={s.fact} aria-live="polite">
            {r ? (
              <>
                <strong>{r.km.toLocaleString('en-IN')} km</strong> by road, typically <strong>{r.transit === 'Next day' ? 'next day' : r.transit}</strong> door to door.
              </>
            ) : (
              'Choose two different cities.'
            )}
          </p>
          <Link href={r ? `/contact/?from=${from}&to=${to}` : '/contact/'} className={ui.btn}>
            Send a freight enquiry <Arrow />
          </Link>
          <p className={s.note}>The lane goes into the form with you. Add what is moving, and the branch nearest your pickup point replies with a rate within one working day.</p>
        </div>
      </div>
    </section>
  )
}
