'use client'
import Link from 'next/link'
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import scene from '@/content/scene.json'
import { Art, Bit, Stage } from './Scene'
import s from './day.module.css'

export interface Stop {
  id: string
  time: string
  ampm: string
  q: string
  a: string
  more: string
  href: string
  go: string
  art: 'bell' | 'coins' | 'form' | 'bus' | 'lamp'
}

/* The sky through the day: [progress, top colour, horizon colour]. Scroll position picks the moment. */
const SKY: [number, number[], number[]][] = [
  [0, [38, 122, 214], [255, 226, 188]],
  [0.26, [30, 116, 214], [176, 218, 250]],
  [0.78, [36, 120, 212], [198, 226, 246]],
  [0.88, [186, 78, 92], [255, 184, 112]],
  [0.97, [12, 21, 56], [40, 60, 128]],
  [1, [12, 21, 56], [40, 60, 128]],
]
/* The same school from the lawn, in four lights. Each picture fades in over the one before: [from, to]. */
const LIGHT = [
  ['noon', 0.14, 0.3],
  ['gold', 0.8, 0.87],
  ['night', 0.9, 0.97],
] as const
function skyAt(p: number): [string, string] {
  let i = 0
  while (i < SKY.length - 2 && p > SKY[i + 1][0]) i++
  const [p0, t0, b0] = SKY[i]
  const [p1, t1, b1] = SKY[i + 1]
  const k = Math.min(1, Math.max(0, (p - p0) / (p1 - p0 || 1)))
  const mix = (a: number[], b: number[]) => `rgb(${a.map((v, j) => Math.round(v + (b[j] - v) * k)).join(',')})`
  return [mix(t0, t1), mix(b0, b1)]
}

function CardArt({ art }: { art: Stop['art'] }) {
  const sizes = '(min-width: 860px) 640px, 100vw'
  if (art !== 'bell')
    return (
      <div className={s.artBox}>
        <Bit name={`cards/${{ coins: 'coins', form: 'form', bus: 'zones', lamp: 'lamp' }[art]}`} sizes={sizes} />
      </div>
    )
  const b = scene.bell
  return (
    <div className={s.artBox}>
      <Bit name="cards/bell-bg" sizes={sizes} />
      <div className={s.bell} style={{ left: `${b.x}%`, top: `${b.y}%`, width: `${b.w}%` } as CSSProperties}>
        <Bit name="cards/bell" sizes="(min-width: 860px) 300px, 45vw" />
      </div>
    </div>
  )
}

export function DayJourney({ stops }: { stops: Stop[] }) {
  const root = useRef<HTMLElement | null>(null)
  const [moving, setMoving] = useState(false) // the later lights are only fetched once somebody starts to scroll
  useEffect(() => {
    const el = root.current
    if (!el) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    el.setAttribute('data-js', '')
    let raf = 0
    const update = () => {
      raf = 0
      const r = el.getBoundingClientRect()
      const vh = window.innerHeight
      if (r.bottom < 0 || r.top > vh) return
      const p = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - vh)))
      const [top, bot] = skyAt(p)
      el.style.setProperty('--sky-top', top)
      el.style.setProperty('--sky-bot', bot)
      // The sun crosses in an arc and is down by late afternoon; then the moon and stars come up.
      const d = Math.min(1, p / 0.9)
      el.style.setProperty('--sun-x', (8 + d * 78).toFixed(2) + 'vw')
      el.style.setProperty('--sun-y', (70 - Math.sin(Math.PI * d) * 56 + (p > 0.9 ? (p - 0.9) * 260 : 0)).toFixed(2) + 'vh')
      for (const [name, from, to] of LIGHT) el.style.setProperty(`--${name}`, Math.min(1, Math.max(0, (p - from) / (to - from))).toFixed(3))
      el.style.setProperty('--over', Math.min(1, Math.max(0, (vh - r.bottom + 60) / 260)).toFixed(3))
      el.style.setProperty('--dark', Math.min(1, Math.max(0, (p - 0.9) / 0.07)).toFixed(3))
    }
    const onScroll = () => {
      if (window.scrollY > 0) setMoving(true)
      if (!raf) raf = requestAnimationFrame(update)
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) e.target.setAttribute('data-in', '')
      },
      { threshold: 0.12 },
    )
    el.querySelectorAll('[data-stop]').forEach((n) => io.observe(n))
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    onScroll()
    return () => {
      io.disconnect()
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [])

  return (
    <section id="day" className={s.day} ref={root} aria-labelledby="day-h">
      <div className={s.sky} aria-hidden="true">
        <div className={s.stars} />
        <div className={s.sunOrb} />
        <div className={s.moon} />
        {(['morning', 'noon', 'gold', 'night'] as const).map((t) => (
          <Stage key={t} className={`${s.yard} ${s[t]}`}>
            {t === 'morning' || moving ? <Art name={`yard/${t}`} /> : null}
          </Stage>
        ))}
      </div>
      <div className={s.flow}>
        <header className={`wrap ${s.head}`}>
          <h2 id="day-h">
            <span>One school day.</span> <span>Five answers.</span>
          </h2>
          <p>Scroll from the first bell to the evening lamps.</p>
        </header>
        {stops.map((st) => (
          <article key={st.id} className={`wrap ${s.stop}`} data-stop data-art={st.art}>
            <div className={s.card}>
              <p className={s.big}>
                {st.time}
                <small>{st.ampm}</small>
              </p>
              <div className={s.art}>
                <CardArt art={st.art} />
              </div>
              <div className={s.text}>
                <h3>{st.q}</h3>
                <p className={s.answer}>{st.a}</p>
                <p className={s.more}>{st.more}</p>
                <Link href={st.href} className={`btn ${s.cta}`}>
                  {st.go}
                </Link>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
