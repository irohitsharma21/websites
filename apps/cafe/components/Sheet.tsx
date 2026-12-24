'use client'
import Link from 'next/link'
import { memo, useEffect, useState } from 'react'
import { Picture, type ImgEntry } from '@rohit/kit/picture'
import { formatINR } from '@rohit/kit/inr'
import images from '@/content/images.json'
import { BAKES, CLOSE, EVENTS, FIRST_OUT, batchOutBy, type Bake } from '@/content/bakes'
import { fmtClock, fmtSpan, istDate } from '@/lib/time'
import { useClock } from './clock'
import s from './sheet.module.css'

const IMG = images as unknown as Record<string, ImgEntry>

interface RowProps {
  time: number
  name: string
  note: string
  state: 'out' | 'oven' | 'later'
  status: string
  progress: number
  onShow: (m: number) => void
}

const Row = memo(function Row({ time, name, note, state, status, progress, onShow }: RowProps) {
  return (
    <li className={s.row} data-state={state}>
      <button type="button" className={`${s.time} display`} onClick={() => onShow(time + 4)} aria-label={`${fmtClock(time)}, show the page at this time`}>
        {fmtClock(time)}
      </button>
      <p className={s.what}>
        <strong>{name}</strong>
        <span>{note}</span>
      </p>
      <p className={s.status}>
        {state === 'oven' && (
          <span className={s.bar} aria-hidden="true">
            <i style={{ transform: `scaleX(${Math.max(0.04, progress)})` }} />
          </span>
        )}
        <span>{status}</span>
      </p>
    </li>
  )
})

export function BakeSheet() {
  const { t, ready, live, glideTo } = useClock()
  const [today, setToday] = useState('')
  useEffect(() => {
    const d = istDate()
    setToday(`${d.day}, ${d.date}`)
  }, [])
  const show = (m: number) => {
    glideTo(m)
    window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  }
  const shut = t >= CLOSE
  const nowIndex = EVENTS.findIndex((e) => e.out > t)
  return (
    <section id="sheet" className={s.sheet} aria-labelledby="sheet-h">
      <header className={s.sheetHead}>
        <h2 id="sheet-h" className="display">
          Today’s bake sheet
        </h2>
        <p>
          {today ? `${today}. ` : ''}
          {ready ? (live ? `Read at ${fmtClock(t)}, India time.` : `Shown as it will be at ${fmtClock(t)}.`) : 'Reading the clock in India.'} Tap a time to move the page to it.
        </p>
      </header>
      <ol className={s.rows} data-ready={ready}>
        {EVENTS.map((e, i) => {
          const start = e.out - e.bake.oven
          const state = !shut && t >= e.out ? 'out' : t >= start && t < e.out ? 'oven' : shut ? 'out' : 'later'
          const status =
            state === 'out'
              ? shut
                ? `Came out ${fmtClock(e.out)}`
                : t - e.out <= e.bake.warm
                  ? `Warm · out ${t - e.out < 1 ? 'just now' : `${fmtSpan(t - e.out)} ago`}`
                  : `Out ${fmtSpan(t - e.out)} ago`
              : state === 'oven'
                ? `In the oven · ${e.out - t} min to go`
                : `Goes in ${fmtClock(start)} · out in ${fmtSpan(e.out - t)}`
          return (
            <Row
              key={e.id}
              time={e.out}
              name={e.bake.name}
              note={`${e.nth === 1 ? 'Second batch' : e.bake.outs.length > 1 ? 'First batch' : 'One batch a day'} · ${e.bake.batch}`}
              state={i === nowIndex && state === 'later' ? 'later' : state}
              status={status}
              progress={state === 'oven' ? (t - start) / e.bake.oven : 0}
              onShow={show}
            />
          )
        })}
      </ol>
      <p className={s.foot}>
        Whole cakes are not on the sheet. They are baked to order and need a day’s notice.{' '}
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

const Card = memo(function Card({ b, state, text }: { b: Bake; state: string; text: string }) {
  return (
    <li className={s.card} data-state={state}>
      <Picture img={IMG[b.img]} alt={`${b.name}`} sizes="(min-width: 900px) 30vw, (min-width: 600px) 46vw, 38vw" className={s.cardPic} imgClassName={s.cardImg} />
      <div className={s.cardText}>
        <p className={s.chip} data-state={state}>
          {text}
        </p>
        <h3 className="display">{b.name}</h3>
        <p className={s.price}>
          <strong>{formatINR(b.price)}</strong> {b.unit}
        </p>
        <p className={s.desc}>{b.line}</p>
        <p className={s.batches}>{b.cake ? 'Ready from 12 noon the next day' : `Out at ${b.outs.map(fmtClock).join(' and ')}`}</p>
      </div>
    </li>
  )
})

export function Counter() {
  const { t, ready } = useClock()
  return (
    <section id="counter" className={s.counter} aria-labelledby="counter-h">
      <header className={s.sheetHead}>
        <h2 id="counter-h" className="display">
          On the counter
        </h2>
        <p>Nine things, made every day. Nothing sits under a heat lamp: when a batch is gone, it is gone till the next one.</p>
      </header>
      <ul className={s.grid} data-ready={ready}>
        {BAKES.map((b) => {
          const st = cardStatus(b, t)
          return <Card key={b.id} b={b} state={st.state} text={st.text} />
        })}
      </ul>
      <p className={s.cta}>
        <Link className="btn" href="/pre-order/">
          Pre-order for pickup
        </Link>
      </p>
    </section>
  )
}
