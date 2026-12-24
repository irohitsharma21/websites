'use client'
import Link from 'next/link'
import { useEffect, useRef, useState, type KeyboardEvent as RKeyboardEvent, type MouseEvent as RMouseEvent, type PointerEvent as RPointerEvent } from 'react'
import { Picture, type ImgEntry } from '@rohit/kit/picture'
import { formatINR } from '@rohit/kit/inr'
import images from '@/content/images.json'
import { BAKES, CLOSE, EVENTS, NOTES, OPEN, OVEN_ON, ovenState, type Bake } from '@/content/bakes'
import { clampDay, fmtClock, fmtSpan } from '@/lib/time'
import { LiveClock, useClock } from './clock'
import s from './hero.module.css'

const IMG = images as unknown as Record<string, ImgEntry>
const PAV = BAKES[0]
const RUSH = 16 * 60 + 6

interface Copy {
  key: string
  lines: [string, string, string]
  sub: string
  subject: Bake
  tag: string
  warm: boolean
  nextLabel: string
  nextValue: string
  progress: number | null
  togo: string
}

function copyFor(t: number): Copy {
  const o = ovenState(t)
  const bakingLine = o.baking
    ? { nextLabel: 'In the oven now', nextValue: `${o.baking.bake.name} · out at ${fmtClock(o.baking.out)}`, progress: o.progress, togo: `${o.baking.out - t} min to go` }
    : null
  if (o.phase === 'asleep')
    return {
      key: 'asleep', lines: ['Oven’s off.', 'Dough’s', 'rising.'], subject: PAV, tag: 'First out · 6:00 am', warm: false,
      sub: `The pehli khep, ladi pav, comes out at 6:00 am. That is ${fmtSpan(o.until)} from now.`,
      nextLabel: 'Oven is lit at', nextValue: `${fmtClock(OVEN_ON)} · shutter up ${fmtClock(OPEN)}`, progress: null, togo: '',
    }
  if (o.phase === 'lit')
    return {
      key: 'lit', lines: ['Oven’s lit.', 'First pav', `in ${fmtSpan(o.until)}.`], subject: PAV, tag: o.baking ? 'In the oven now' : `Goes in at ${fmtClock(PAV.outs[0] - PAV.oven)}`, warm: false,
      sub: 'The baker came in at 4:30. The shutter goes up at 7:00 am with pav, milk bread and the first chai.',
      ...(bakingLine ?? { nextLabel: 'Shutter up', nextValue: fmtClock(OPEN), progress: null, togo: '' }),
    }
  if (o.phase === 'closed')
    return {
      key: 'closed', lines: ['Shutter’s', 'down.', 'Back at 6.'], subject: PAV, tag: 'First out · 6:00 am', warm: false,
      sub: `Tomorrow’s pehli khep, ladi pav, comes out at 6:00 am, ${fmtSpan(o.until)} from now. Pre-orders stay open all night.`,
      nextLabel: 'Oven is lit at', nextValue: `${fmtClock(OVEN_ON)} · shutter up ${fmtClock(OPEN)}`, progress: null, togo: '',
    }
  const nextLine =
    bakingLine ??
    (o.next
      ? { nextLabel: 'Next out', nextValue: `${o.next.bake.name} at ${fmtClock(o.next.out)}`, progress: null, togo: '' }
      : { nextLabel: 'Shutter down', nextValue: fmtClock(CLOSE), progress: null, togo: '' })
  if (o.last && o.ago <= 60) {
    const b = o.last.bake
    const warm = o.ago <= b.warm
    return {
      key: `out-${o.last.id}`, lines: [b.head, 'came out', o.ago < 1 ? 'just now.' : `${fmtSpan(o.ago)} ago.`], subject: b, warm,
      tag: warm ? 'Still warm' : `Out at ${fmtClock(o.last.out)}`,
      sub:
        o.phase === 'early'
          ? 'The shutter goes up at 7:00 am. Pre-order now and yours is kept aside from this batch.'
          : warm
            ? `Still warm on the counter. ${formatINR(b.price)} for ${b.unit === 'each' ? 'one' : `a ${b.unit}`}.`
            : `On the counter since ${fmtClock(o.last.out)}. ${formatINR(b.price)} for ${b.unit === 'each' ? 'one' : `a ${b.unit}`}.`,
      ...nextLine,
    }
  }
  if (o.next && o.last) {
    const b = o.next.bake
    return {
      key: `next-${o.next.id}`, lines: [b.head, b.many ? 'come out' : 'comes out', `in ${fmtSpan(o.until)}.`], subject: b, warm: false,
      tag: o.baking?.id === o.next.id ? 'In the oven now' : `Goes in at ${fmtClock(o.next.out - b.oven)}`,
      sub: `Last out was ${o.last.bake.name.toLowerCase()} at ${fmtClock(o.last.out)}, and it is still on the counter.`,
      ...nextLine,
    }
  }
  return {
    key: 'last', lines: ['Last batch', 'is out.', 'Open till 9.'], subject: PAV, tag: 'Out at 5:30 pm', warm: false,
    sub: 'Evening pav came out at 5:30 pm. Whatever bread is left at 9 is sliced and baked again as tomorrow’s rusk.',
    ...nextLine,
  }
}

export function Hero() {
  const { t, liveMin, ready, live, glideTo } = useClock()
  const c = copyFor(t)
  const night = t < 360 || t >= CLOSE
  // The tray keeps the previous photograph under the new one, so a change of bake is a cross-fade, not a blink.
  const [stack, setStack] = useState<string[]>([])
  useEffect(() => {
    if (!ready) return
    setStack((prev) => (prev.length === 0 ? [c.subject.img] : prev[prev.length - 1] === c.subject.img ? prev : [prev[prev.length - 1], c.subject.img]))
  }, [ready, c.subject.img])

  return (
    <section className={s.hero} data-ready={ready} aria-label="Out of the oven right now">
      <div className={s.words}>
        <p className={s.live}>
          <span className={s.lamp} data-on={t >= OVEN_ON && t < 18 * 60} aria-hidden="true" />
          {live ? (
            <>
              <span>Rajpur Road, Dehradun</span>
              <span className={s.sep} aria-hidden="true" />
              <LiveClock />
            </>
          ) : (
            <>
              <span>{t < liveMin ? 'Looking back at' : 'Looking ahead to'}</span>
              <strong className={s.previewTime}>{fmtClock(t)}</strong>
            </>
          )}
        </p>
        <noscript>
          <p className={s.nojs}>
            Pehli Khep bakes in batches from 6:00 am to 5:30 pm and is open from 7:00 am to 9:00 pm. With JavaScript on, this page shows what is out of the oven right now.
          </p>
        </noscript>
        <h1 className={s.head}>
          <span className={s.line} key={`${c.key}-0`}>
            <span>{c.lines[0]}</span>
          </span>
          <span className={s.line} key={`${c.key}-1`}>
            <span style={{ animationDelay: '60ms' }}>{c.lines[1]}</span>
          </span>
          <span className={s.line} key={`${c.key}-2`}>
            <span className={s.count} style={{ animationDelay: '120ms' }}>
              {c.lines[2]}
            </span>
          </span>
        </h1>
        <p className={s.sub}>{c.sub}</p>
        <div className={s.next}>
          <p>
            <span className={s.nextLabel}>{c.nextLabel}</span>
            <span className={s.nextValue}>{c.nextValue}</span>
          </p>
          {c.progress != null && (
            <p className={s.bake}>
              <span className={s.bar} aria-hidden="true">
                <i style={{ transform: `scaleX(${Math.max(0.03, c.progress)})` }} />
              </span>
              <span>{c.togo}</span>
            </p>
          )}
        </div>
        <div className={s.actions}>
          <Link className="btn" href="/pre-order/">
            {night ? 'Book tomorrow’s first batch' : 'Pre-order for pickup'}
          </Link>
          {night && live && (
            <button type="button" className="btn btnLine" onClick={() => glideTo(RUSH)}>
              See the 4 pm rush
            </button>
          )}
        </div>
      </div>

      <div className={s.trayWrap}>
        <svg className={s.steam} data-on={c.warm} viewBox="0 0 120 60" aria-hidden="true">
          <path d="M22 56c-8-10 8-16 0-26s6-16 0-24" />
          <path d="M60 58c-9-11 9-18 0-29s7-17 0-25" />
          <path d="M98 56c-8-10 8-16 0-26s6-16 0-24" />
        </svg>
        <figure className={s.tray}>
          {stack.map((k, i) => (
            <Picture
              key={k}
              img={IMG[k]}
              alt={i === stack.length - 1 ? `${c.subject.name} at Pehli Khep` : ''}
              sizes="(min-width: 900px) 40vw, 92vw"
              priority
              className={i > 0 ? s.photoIn : s.photo}
              imgClassName={s.photoImg}
            />
          ))}
          <figcaption className={s.tag} data-warm={c.warm}>
            {c.tag}
          </figcaption>
        </figure>
      </div>

      <DayDial />
    </section>
  )
}

const HOURS = Array.from({ length: 25 }, (_, i) => i)
const hourLabel = (h: number) => (h === 0 || h === 24 ? '12 am' : h === 12 ? 'noon' : `${h % 12} ${h < 12 ? 'am' : 'pm'}`)

function DayDial() {
  const { t, ready, live, setPreview, glideTo, stopGlide } = useClock()
  const [ppm, setPpm] = useState(1.5)
  const [dragging, setDragging] = useState(false)
  const drag = useRef<{ x: number; min: number; moved: boolean; lastX: number; lastT: number; v: number } | null>(null)
  const track = useRef<HTMLDivElement>(null)
  const fling = useRef(0)
  const justDragged = useRef(false)
  const tRef = useRef(t)
  tRef.current = t

  useEffect(() => {
    const fit = () => setPpm(window.innerWidth >= 900 ? 2.2 : 1.5)
    fit()
    window.addEventListener('resize', fit)
    return () => {
      window.removeEventListener('resize', fit)
      cancelAnimationFrame(fling.current)
    }
  }, [])

  // Two-finger sideways swipe on a trackpad moves the day too. Vertical wheel is left alone so the page scrolls.
  useEffect(() => {
    const el = track.current
    if (!el) return
    let acc = 0
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) || Math.abs(e.deltaX) < 1) return
      e.preventDefault()
      cancelAnimationFrame(fling.current)
      stopGlide()
      acc += e.deltaX / ppm
      const whole = Math.trunc(acc)
      if (whole === 0) return
      acc -= whole
      setPreview(clampDay(tRef.current + whole))
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [ppm, setPreview, stopGlide])

  const onDown = (e: RPointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return
    cancelAnimationFrame(fling.current)
    stopGlide()
    drag.current = { x: e.clientX, min: tRef.current, moved: false, lastX: e.clientX, lastT: e.timeStamp, v: 0 }
  }
  const onMove = (e: RPointerEvent<HTMLDivElement>) => {
    const d = drag.current
    if (!d) return
    const dx = e.clientX - d.x
    if (!d.moved) {
      if (Math.abs(dx) < 5) return
      d.moved = true
      setDragging(true)
      try {
        e.currentTarget.setPointerCapture(e.pointerId)
      } catch {
        /* pointer already gone */
      }
    }
    const dt = e.timeStamp - d.lastT
    if (dt > 0) d.v = 0.6 * d.v + 0.4 * ((e.clientX - d.lastX) / dt)
    d.lastX = e.clientX
    d.lastT = e.timeStamp
    setPreview(clampDay(d.min - dx / ppm))
  }
  const onUp = (e: RPointerEvent<HTMLDivElement>) => {
    const d = drag.current
    drag.current = null
    if (!d || !d.moved) return
    setDragging(false)
    justDragged.current = true
    window.setTimeout(() => (justDragged.current = false), 60)
    const still = e.timeStamp - d.lastT > 90
    let v = still ? 0 : -d.v / ppm
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || Math.abs(v) < 0.05) return
    let p = tRef.current
    let last = performance.now()
    const step = (now: number) => {
      const dt = Math.min(40, now - last)
      last = now
      p = clampDay(p + v * dt)
      v *= Math.pow(0.993, dt)
      setPreview(p)
      if (Math.abs(v) > 0.006 && p > 0 && p < 1439) fling.current = requestAnimationFrame(step)
    }
    fling.current = requestAnimationFrame(step)
  }
  const onCancel = () => {
    drag.current = null
    setDragging(false)
  }
  const onClick = (e: RMouseEvent<HTMLDivElement>) => {
    if (justDragged.current) return
    if ((e.target as HTMLElement).closest('[role="slider"]')) return
    const r = track.current?.getBoundingClientRect()
    if (!r) return
    const off = e.clientX - (r.left + r.width / 2)
    if (Math.abs(off) < 8) return
    glideTo(clampDay(Math.round(tRef.current + off / ppm)))
  }
  const onKey = (e: RKeyboardEvent<HTMLDivElement>) => {
    const jump: Record<string, number> = { ArrowRight: 5, ArrowUp: 5, ArrowLeft: -5, ArrowDown: -5, PageUp: 60, PageDown: -60 }
    if (e.key in jump) {
      e.preventDefault()
      stopGlide()
      setPreview(clampDay(tRef.current + jump[e.key]))
    } else if (e.key === 'Home' || e.key === 'Escape') {
      e.preventDefault()
      glideTo(null)
    }
  }

  const o = ovenState(t)
  const say = o.last && o.phase !== 'closed' ? `${o.last.bake.name} came out ${fmtSpan(o.ago)} ago` : 'the oven is off'

  return (
    <div className={s.dial} data-ready={ready}>
      <div className={s.dialHead}>
        <p className={s.hint}>
          <svg viewBox="0 0 28 16" width="28" height="16" aria-hidden="true">
            <path d="M8 3 3 8l5 5M20 3l5 5-5 5M3 8h22" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span>
            Drag the day<span className={s.hintMore}> to see other hours</span>
          </span>
        </p>
        {live ? (
          t < 360 || t >= CLOSE ? (
            <button type="button" className={`${s.back} ${s.jump}`} onClick={() => glideTo(RUSH)}>
              Show me 4 pm
            </button>
          ) : (
            <p className={s.following}>Following the clock</p>
          )
        ) : (
          <button type="button" className={s.back} onClick={() => glideTo(null)}>
            Back to now
          </button>
        )}
      </div>
      <div
        ref={track}
        className={s.track}
        data-dragging={dragging}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onCancel}
        onClick={onClick}
      >
        <div className={s.tape} style={{ width: 1440 * ppm, transform: `translate3d(${-t * ppm}px,0,0)` }} aria-hidden="true">
          <span className={s.shut} style={{ left: -1600, width: OPEN * ppm + 1600 }} />
          <span className={s.shut} style={{ left: CLOSE * ppm, width: (1440 - CLOSE) * ppm + 1600 }} />
          <span className={s.heat} style={{ left: OVEN_ON * ppm, width: (17 * 60 + 30 - OVEN_ON) * ppm }} />
          <span className={s.rail} style={{ backgroundSize: `${15 * ppm}px 100%` }} />
          {HOURS.map((h) => (
            <span key={h} className={s.hour} style={{ left: h * 60 * ppm }}>
              {hourLabel(h)}
            </span>
          ))}
          <span className={s.mark} data-row="2" style={{ left: OPEN * ppm }}>
            <b>Shutter up</b>
          </span>
          <span className={s.mark} data-row="2" style={{ left: CLOSE * ppm }}>
            <b>Shutter down</b>
          </span>
          {NOTES.map((n) => (
            <span key={n.t} className={s.mark} data-row={n.row} data-note="true" style={{ left: n.t * ppm }}>
              <b>{n.label}</b>
            </span>
          ))}
          {EVENTS.map((e, i) => (
            <span key={e.id} className={s.mark} data-row={i % 2} data-out={e.out <= t} style={{ left: e.out * ppm }}>
              <b>{e.bake.head}</b>
              <i />
            </span>
          ))}
        </div>
        <div
          className={s.needle}
          role="slider"
          tabIndex={0}
          aria-label="Time of day shown on this page. Arrow keys move five minutes, Home returns to now."
          aria-valuemin={0}
          aria-valuemax={1439}
          aria-valuenow={t}
          aria-valuetext={`${fmtClock(t)}, ${say}`}
          onKeyDown={onKey}
        >
          <span className={s.bubble}>{fmtClock(t)}</span>
        </div>
      </div>
    </div>
  )
}
