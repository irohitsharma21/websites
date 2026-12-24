'use client'
import Link from 'next/link'
import { memo, useCallback, useEffect, useRef, useState } from 'react'
import { Picture, type ImgEntry } from '@rohit/kit/picture'
import { formatINR } from '@rohit/kit/inr'
import images from '@/content/images.json'
import { BAKES, CLOSE, EVENTS, FIRST_OUT, batchOutBy, type Bake } from '@/content/bakes'
import { fmtClock, fmtSpan, istDate } from '@/lib/time'
import { useClock } from './clock'
import { Tray } from './Tray'
import s from './sheet.module.css'

const IMG = images as unknown as Record<string, ImgEntry>

interface RowProps {
  first: boolean
  bake: string
  time: number
  name: string
  note: string
  batch: string
  state: 'out' | 'oven' | 'later'
  warm: boolean
  status: string
  progress: number
  onShow: (m: number) => void
}

const Row = memo(function Row({ first, bake, time, name, note, batch, state, warm, status, progress, onShow }: RowProps) {
  const ref = useRef<HTMLLIElement>(null)
  // The tray is pushed onto its rail the first time it is seen; dough and steam only move while it is on screen.
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (el.getBoundingClientRect().top > window.innerHeight) el.dataset.seen = 'false'
    const io = new IntersectionObserver(
      ([e]) => {
        el.dataset.on = String(e.isIntersecting)
        if (e.isIntersecting) el.dataset.seen = 'true'
      },
      { rootMargin: '0px 0px -8% 0px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return (
    <li ref={ref} className={s.row} data-first={first} data-state={state}>
      <p className={s.what}>
        <strong className={first ? 'display' : undefined}>{name}</strong>
        <span>{note}</span>
        {batch && <span className={s.batch}>{batch}</span>}
      </p>
      <button type="button" className={`${s.time} display`} onClick={() => onShow(time + 4)} aria-label={`${fmtClock(time)}, ${name}. Show the page at this time`}>
        {fmtClock(time)}
      </button>
      <div className={s.shelf}>
        <span className={s.heat} aria-hidden="true" />
        <Tray
          bake={bake}
          done={state === 'out' ? 1 : state === 'oven' ? Math.min(0.94, Math.max(0.12, progress)) : 0}
          sizes={first ? '(min-width: 900px) 170px, 90px' : '(min-width: 900px) 130px, 90px'}
          className={s.tray}
        />
        <span className={s.steam} data-on={warm} aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
      </div>
      <p className={s.status}>
        <span>{status}</span>
        {state === 'oven' && (
          <span className={s.bar} aria-hidden="true">
            <i style={{ transform: `scaleX(${Math.max(0.04, progress)})` }} />
          </span>
        )}
      </p>
    </li>
  )
})

export function BakeSheet() {
  const { t, ready, live, glideTo, running, runDay, stopGlide } = useClock()
  const [today, setToday] = useState('')
  useEffect(() => {
    const d = istDate()
    setToday(`${d.day}, ${d.date}`)
  }, [])
  const show = useCallback(
    (m: number) => {
      glideTo(m)
      window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
    },
    [glideTo],
  )
  const shut = t >= CLOSE
  return (
    <section id="sheet" className={s.sheet} aria-labelledby="sheet-h">
      <header className={s.sheetHead}>
        <h2 id="sheet-h" className="display">
          Today’s bake sheet
        </h2>
        <div>
          <p>
            {today ? `${today}. ` : ''}
            {ready ? (live ? `The trays as they are at ${fmtClock(t)}.` : `The trays as they will be at ${fmtClock(t)}.`) : 'Reading the clock in India.'}
          </p>
          <div className={s.sheetActs}>
            <button type="button" className={`btn ${s.run}`} onClick={() => (running ? stopGlide() : runDay())}>
              <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true">
                <path d={running ? 'M4 3h4v14H4zM12 3h4v14h-4z' : 'M5 2.6 17 10 5 17.4z'} fill="currentColor" />
              </svg>
              {running ? 'Hold it here' : 'Bake the whole day'}
            </button>
            {!live && !running && (
              <button type="button" className={s.now} onClick={() => glideTo(null)}>
                Back to now
              </button>
            )}
          </div>
        </div>
      </header>
      <ol className={s.rows} data-ready={ready} data-night={t < EVENTS[0].out}>
        {EVENTS.map((e, i) => {
          const start = e.out - e.bake.oven
          const state = shut || t >= e.out ? 'out' : t >= start ? 'oven' : 'later'
          const warm = !shut && state === 'out' && t - e.out <= e.bake.warm
          const status =
            state === 'out'
              ? shut
                ? `Came out ${fmtClock(e.out)}`
                : warm
                  ? `Warm · out ${t - e.out < 1 ? 'just now' : `${fmtSpan(t - e.out)} ago`}`
                  : `Out ${fmtSpan(t - e.out)} ago`
              : state === 'oven'
                ? `In the oven · ${fmtSpan(e.out - t)} to go`
                : `Goes in ${fmtClock(start)} · out in ${fmtSpan(e.out - t)}`
          return (
            <Row
              key={e.id}
              first={i === 0}
              bake={e.bake.id}
              time={e.out}
              name={e.bake.name}
              note={i === 0 ? `The pehli khep: the first ${e.bake.batch.replace(' ', '\u00a0')} of the day` : `${e.nth === 1 ? 'Second batch' : e.bake.outs.length > 1 ? 'First batch' : 'One batch a day'}`}
              batch={i === 0 ? '' : e.bake.batch}
              state={state}
              warm={warm}
              status={status}
              progress={state === 'oven' ? (t - start) / e.bake.oven : 0}
              onShow={show}
            />
          )
        })}
      </ol>
      <p className={s.foot}>
        Tap a tray to move the whole page to its hour. Whole cakes are baked to order and need a day’s notice.{' '}
        <Link href="/pre-order/">Order one for tomorrow</Link>
      </p>
    </section>
  )
}

function cardStatus(b: Bake, t: number): { state: 'warm' | 'out' | 'later' | 'order'; text: string } {
  if (b.cake) return { state: 'order', text: 'Order a day ahead' }
  if (t < FIRST_OUT || t >= CLOSE) return { state: 'later', text: `First out ${fmtClock(b.outs[0])}` }
  const out = batchOutBy(b, t)
  if (out == null) return { state: 'later', text: `Out at ${fmtClock(b.outs[0])}` }
  const ago = t - out
  if (ago <= b.warm) return { state: 'warm', text: `Warm · out ${ago < 1 ? 'just now' : `${fmtSpan(ago)} ago`}` }
  return { state: 'out', text: `Out since ${fmtClock(out)}` }
}

const Card = memo(function Card({ b, state, text, tone }: { b: Bake; state: string; text: string; tone: number }) {
  return (
    <li className={s.card} data-tone={tone}>
      <div className={s.cardCut}>
        <Picture img={IMG[`cut/${b.id}`]} alt={b.name} sizes="(min-width: 900px) 30vw, 76vw" placeholder="none" imgClassName={s.cardImg} draggable={false} />
      </div>
      <p className={s.chip} data-state={state}>
        {text}
      </p>
      <h3 className="display">{b.name}</h3>
      <p className={s.price}>
        <strong>{formatINR(b.price)}</strong> {b.unit}
      </p>
      <p className={s.desc}>{b.line}</p>
      <p className={s.batches}>{b.cake ? 'Ready from 12 noon the next day' : `Out at ${b.outs.map(fmtClock).join(' and ')}`}</p>
    </li>
  )
})

export function Counter() {
  const { t, ready } = useClock()
  const rail = useRef<HTMLUListElement>(null)

  // Each cut-out leans with its distance from the middle of the rail, so the run has depth as it moves.
  useEffect(() => {
    const el = rail.current
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const cards = Array.from(el.children) as HTMLElement[]
    let raf = 0
    const update = () => {
      raf = 0
      const mid = el.scrollLeft + el.clientWidth / 2
      for (const c of cards) {
        const o = (c.offsetLeft + c.offsetWidth / 2 - mid) / el.clientWidth
        c.style.setProperty('--o', Math.max(-1.2, Math.min(1.2, o)).toFixed(3))
      }
    }
    const on = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }
    update()
    el.addEventListener('scroll', on, { passive: true })
    window.addEventListener('resize', on)
    return () => {
      el.removeEventListener('scroll', on)
      window.removeEventListener('resize', on)
      cancelAnimationFrame(raf)
    }
  }, [])

  const nudge = (dir: number) => {
    const el = rail.current
    if (!el) return
    const card = el.firstElementChild as HTMLElement | null
    el.scrollBy({ left: dir * ((card?.offsetWidth ?? 320) + 20), behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  }

  return (
    <section id="counter" className={s.counter} aria-labelledby="counter-h">
      <header className={s.counterHead}>
        <h2 id="counter-h" className="display">
          On the counter
        </h2>
        <div className={s.arrows}>
          <button type="button" onClick={() => nudge(-1)} aria-label="Earlier bakes">
            <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
              <path d="M14 5l-7 7 7 7M7 12h13" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <button type="button" onClick={() => nudge(1)} aria-label="More bakes">
            <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
              <path d="M10 5l7 7-7 7M17 12H4" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>
      </header>
      <ul className={s.rail} ref={rail} data-ready={ready} tabIndex={0} aria-label="Nine bakes, in the order they come out. Scroll sideways.">
        {BAKES.map((b, i) => {
          const st = cardStatus(b, t)
          return <Card key={b.id} b={b} state={st.state} text={st.text} tone={i % 3} />
        })}
      </ul>
      <p className={s.cta}>
        <Link className="btn" href="/pre-order/">
          Fill a tray for pickup
        </Link>
      </p>
    </section>
  )
}
