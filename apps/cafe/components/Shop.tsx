'use client'
import Link from 'next/link'
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { Picture, type ImgEntry } from '@rohit/kit/picture'
import images from '@/content/images.json'
import { CLOSE, FIRST_OUT, LAST_PICKUP, OPEN, OVEN_ON } from '@/content/bakes'
import { fmtClock } from '@/lib/time'
import { useClock } from './clock'
import s from './shop.module.css'

const IMG = images as unknown as Record<string, ImgEntry>
const SIZES = '(min-width: 900px) 58vw, 104vw'
const HOURS = [
  { t: OVEN_ON, label: 'Oven is stoked' },
  { t: FIRST_OUT, label: 'First batch out' },
  { t: OPEN, label: 'Shutter up' },
  { t: 17 * 60 + 30, label: 'Last batch out' },
  { t: LAST_PICKUP, label: 'Last pickup' },
  { t: CLOSE, label: 'Shutter down' },
]

/** 0 in daylight, 1 after dark, in step with the page colour. */
function darkness(t: number) {
  const up = (t - 325) / 45
  const down = (t - 1125) / 80
  return Math.min(1, Math.max(0, t < 720 ? 1 - up : down))
}

export function Shop() {
  const { t, ready, glideTo } = useClock()
  const ref = useRef<HTMLDivElement>(null)
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setSeen(true), { threshold: 0.45 })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  const open = t >= OPEN && t < CLOSE
  // The baker lifts the shutter a little when the oven is lit; it goes all the way up at seven.
  const lift = !seen || !ready ? 0 : open ? 100 : t >= OVEN_ON && t < OPEN ? 17 : 0
  const now = HOURS.reduce((n, h, i) => (h.t <= t ? i : n), -1)
  const say = open ? 'The shutter is up and the counter is full.' : t >= OVEN_ON && t < OPEN ? 'The shutter is down, with the oven lit behind it.' : 'The shutter is down for the night.'

  return (
    <section id="visit" className={s.visit} aria-labelledby="visit-h" style={{ '--dark': darkness(t) } as CSSProperties}>
      <svg className={s.hills} viewBox="0 0 1440 420" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
        <path className={s.far} d="M0 210 90 168l70 30 96-88 84 52 92-96 70 58 82-40 104 78 96-104 92 70 84-34 90 66 96-92 84 62 90-46 120 84v242H0Z" />
        <path className={s.near} d="M0 300c70-26 120-58 196-50s110 44 184 34 118-66 210-62 122 58 214 52 130-70 226-60 118 52 196 44 122-40 214-46v208H0Z" />
      </svg>

      <div className={s.head}>
        <h2 id="visit-h" className="display">
          Find us on Rajpur Road.
        </h2>
        <p>
          Pehli Khep, Rajpur Road, Dehradun, Uttarakhand 248001. Counter phone <strong>+91 135 555 0112</strong>
        </p>
      </div>

      <div ref={ref} className={s.shop} role="img" aria-label={`The Pehli Khep shopfront at ${fmtClock(t)}. ${say}`}>
        <Picture img={IMG['shop/base-day']} alt="" sizes={SIZES} placeholder="none" className={s.layer} draggable={false} />
        <Picture img={IMG['shop/base-night']} alt="" sizes={SIZES} placeholder="none" className={`${s.layer} ${s.night}`} draggable={false} />
        <span className={s.opening}>
          <span className={s.shutter} style={{ transform: `translate3d(0,${-lift}%,0)` }}>
            <Picture img={IMG['shop/shutter-day']} alt="" sizes="(min-width: 900px) 29vw, 52vw" placeholder="none" className={s.layer} draggable={false} />
            <Picture img={IMG['shop/shutter-night']} alt="" sizes="(min-width: 900px) 29vw, 52vw" placeholder="none" className={`${s.layer} ${s.night}`} draggable={false} />
          </span>
        </span>
        <Picture img={IMG['shop/awning-day']} alt="" sizes={SIZES} placeholder="none" className={s.layer} draggable={false} />
        <Picture img={IMG['shop/awning-night']} alt="" sizes={SIZES} placeholder="none" className={`${s.layer} ${s.night}`} draggable={false} />
        <span className={s.pool} />
      </div>

      <div className={s.hours}>
        <p id="hours-h">Open every day. Tap an hour to see it.</p>
        <ul aria-labelledby="hours-h">
          {HOURS.map((h, i) => (
            <li key={h.t}>
              <button type="button" onClick={() => glideTo(h.t)} aria-pressed={ready && i === now}>
                <span>{h.label}</span>
                <strong className="display">{fmtClock(h.t)}</strong>
              </button>
            </li>
          ))}
        </ul>
        <p>Walk in, or pre-order and we keep yours aside. Pay at the counter: cash, card or UPI.</p>
        <Link className="btn" href="/pre-order/">
          Pre-order for pickup
        </Link>
      </div>
    </section>
  )
}
