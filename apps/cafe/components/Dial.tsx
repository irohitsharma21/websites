'use client'
import { useEffect, useRef, useState, type KeyboardEvent as RKeyboardEvent, type MouseEvent as RMouseEvent, type PointerEvent as RPointerEvent } from 'react'
import { CLOSE, EVENTS, NOTES, OPEN, OVEN_ON, ovenState } from '@/content/bakes'
import { clampDay, fmtClock, fmtSpan } from '@/lib/time'
import { useClock } from './clock'
import s from './dial.module.css'

const RUSH = 16 * 60 + 6

const HOURS = Array.from({ length: 25 }, (_, i) => i)
const hourLabel = (h: number) => (h === 0 || h === 24 ? '12 am' : h === 12 ? 'noon' : `${h % 12} ${h < 12 ? 'am' : 'pm'}`)

export function DayDial() {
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
              See the 4 pm rush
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
        {/* labels sit above the marker line, so it never crosses a word */}
        <div className={`${s.tape} ${s.labels}`} style={{ width: 1440 * ppm, transform: `translate3d(${-t * ppm}px,0,0)` }} aria-hidden="true">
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
      </div>
    </div>
  )
}
