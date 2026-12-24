'use client'
// One day at the garage as five posters on one red wall: a huge time, and the thing that happens at that time in
// front of it. The stage is pinned; scrolling (or the five buttons) changes the time, and every object arrives in
// its own way: the wheel rolls up, comes apart, the slip is ticked, the box drops, the key swings.
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { formatINR } from '@rohit/kit/inr'
import { useLenis } from '@rohit/kit/smooth-scroll'
import { prefersReducedMotion } from '@rohit/kit/reduced-motion'
import { jobById, jobPrice } from '@/content/services'
import { Check } from './icons'
import s from './Day.module.css'

const line = (id: string) => jobPrice(jobById.get(id)!, 'sedan')
const slip = [
  { id: 'pads', yes: true },
  { id: 'align', yes: true },
  { id: 'struts', yes: false },
]

function Slip() {
  return (
    <div className={s.slip}>
      <p className={s.slipHead}>
        Example estimate <span>Sedan</span>
      </p>
      <ul>
        {slip.map((l) => (
          <li key={l.id} data-yes={l.yes}>
            <span className={s.tick} aria-hidden>
              {l.yes ? <Check /> : null}
            </span>
            <span className={s.slipJob}>
              {jobById.get(l.id)!.name}
              <small>{l.yes ? 'Yes, go ahead' : 'Not this time'}</small>
            </span>
            <span className="num">{formatINR(line(l.id))}</span>
          </li>
        ))}
      </ul>
      <p className={s.slipSum}>
        You approve <b className="num">{formatINR(slip.filter((l) => l.yes).reduce((t, l) => t + line(l.id), 0))}</b>
      </p>
    </div>
  )
}

const Frame = ({ f, alt }: { f: string; alt: string }) => (
  <img src={`/seq/s/${f}.webp`} srcSet={`/seq/s/${f}.webp 640w, /seq/l/${f}.webp 1000w`} sizes="(min-width: 1000px) 50vw, 100vw" width={1000} height={1000} alt={alt} loading="lazy" decoding="async" />
)

const beats: { id: string; time: string; text: string; thing: ReactNode }[] = [
  { id: 'in', time: '9:00', text: 'Drop it, or we collect it within 8 km.', thing: <Frame f="f_000" alt="The wheel corner as it came in" /> },
  { id: 'apart', time: '9:40', text: 'On the lift. Photos of every worn part on WhatsApp.', thing: <Frame f="f_031" alt="The same corner, taken apart" /> },
  { id: 'yes', time: 'Yes?', text: 'Nothing starts until you approve it, line by line.', thing: <Slip /> },
  { id: 'box', time: '1:00', text: 'Old parts boxed and put in your boot.', thing: <img src="/parts/box.webp" width={1000} height={1000} alt="A cardboard box with a rusty brake disc, worn pads and an old strut" loading="lazy" decoding="async" /> },
  { id: 'key', time: '5:30', text: 'Test drive, wash, keys. The bill matches the estimate.', thing: <img src="/parts/key.webp" width={1000} height={1000} alt="A car key with the garage's yellow tag" loading="lazy" decoding="async" /> },
]
const N = beats.length

export function Day({ foot }: { foot: ReactNode }) {
  const root = useRef<HTMLElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const [on, setOn] = useState(0)
  const lenis = useLenis()

  useEffect(() => {
    const el = root.current, st = stage.current
    if (!el || !st || prefersReducedMotion()) return
    let raf = 0, visible = false, last = -1
    const tick = () => {
      raf = requestAnimationFrame(tick)
      if (!visible) return
      const r = el.getBoundingClientRect()
      const p = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - st.clientHeight)))
      if (p === last) return
      last = p
      const at = Math.min(N - 0.0001, p * N)
      st.style.setProperty('--t', (at % 1).toFixed(3)) // how far through this moment: the object drifts with it
      setOn(Math.floor(at))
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

  const go = (k: number) => {
    const el = root.current, st = stage.current
    if (!el || !st) return
    const top = el.getBoundingClientRect().top + window.scrollY + ((k + 0.4) / N) * (el.offsetHeight - st.clientHeight)
    if (lenis) lenis.scrollTo(top, { duration: 0.9 })
    else window.scrollTo({ top, behavior: 'smooth' })
  }

  return (
    <section ref={root} className={s.day} aria-labelledby="day-h">
      <div ref={stage} className={s.stage}>
        <h2 id="day-h" className={`display ${s.h}`}>
          One day, five moments
        </h2>
        <ol className={s.beats}>
          {beats.map((b, k) => (
            <li key={b.id} className={s.beat} data-b={b.id} data-s={k === on ? 'on' : k < on ? 'past' : 'next'}>
              <span className={`display ${s.time}`}>
                <span>{b.time}</span>
              </span>
              <div className={s.thing}>
                <div className={s.drift}>{b.thing}</div>
              </div>
              <p className={s.text}>{b.text}</p>
            </li>
          ))}
        </ol>
        <div className={s.rail} role="group" aria-label="Moments of the day">
          {beats.map((b, k) => (
            <button key={b.id} type="button" className={s.stop} data-s={k === on ? 'on' : k < on ? 'past' : 'next'} aria-current={k === on ? 'step' : undefined} onClick={() => go(k)}>
              {b.time}
            </button>
          ))}
        </div>
        <p className={s.foot}>{foot}</p>
      </div>
    </section>
  )
}
