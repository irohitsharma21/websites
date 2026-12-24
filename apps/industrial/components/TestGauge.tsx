'use client'
// The test-bay gauge: pick a pressure rating, the needle swings to the shell test pressure.
// The dial range follows test-bay practice: the next standard gauge above the test pressure.
import { useEffect, useRef, useState } from 'react'
import { RATINGS, testPressures, type Rating } from '@/content/products'
import s from './TestGauge.module.css'

const RANGES = [25, 40, 60, 100, 160, 250, 400]
const A0 = -135
const SWEEP = 270
const polar = (deg: number, r: number): [number, number] => {
  const a = ((deg - 90) * Math.PI) / 180
  return [160 + Math.cos(a) * r, 168 + Math.sin(a) * r]
}
const arc = (from: number, to: number, r: number) => {
  const [x1, y1] = polar(from, r)
  const [x2, y2] = polar(to, r)
  return `M${x1.toFixed(1)} ${y1.toFixed(1)} A${r} ${r} 0 ${to - from > 180 ? 1 : 0} 1 ${x2.toFixed(1)} ${y2.toFixed(1)}`
}

export function TestGauge() {
  const [rating, setRating] = useState<Rating>('Class 150')
  const [live, setLive] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setLive(true)
          io.disconnect()
        }
      },
      { threshold: 0.4 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  const t = testPressures(rating)
  const full = RANGES.find((r) => r >= t.shell * 1.25) ?? 400
  const deg = (v: number) => A0 + (SWEEP * v) / full
  const needle = live ? deg(t.shell) : A0

  return (
    <div className={s.rig} ref={ref}>
      <div className={s.dialWrap}>
        <svg className={s.dial} viewBox="0 0 320 300" role="img" aria-label={`Test gauge reading ${t.shell} bar, the shell test pressure for ${rating}`}>
          <circle cx="160" cy="168" r="150" className={s.case} />
          <circle cx="160" cy="168" r="138" className={s.face} />
          {Array.from({ length: 51 }, (_, i) => {
            const d = A0 + (SWEEP * i) / 50
            const major = i % 10 === 0
            const [x1, y1] = polar(d, 126)
            const [x2, y2] = polar(d, major ? 106 : i % 5 === 0 ? 113 : 118)
            return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} className={major ? s.major : s.minor} />
          })}
          {Array.from({ length: 6 }, (_, i) => {
            const [x, y] = polar(A0 + (SWEEP * i) / 5, 88)
            return (
              <text key={`${full}-${i}`} x={x} y={y + 6} textAnchor="middle" className={s.num}>
                {(full * i) / 5}
              </text>
            )
          })}
          <path d={arc(deg(0), deg(t.cwp), 132)} className={s.work} />
          <path d={arc(deg(t.cwp), deg(t.shell), 132)} className={s.test} />
          <text x="160" y="226" textAnchor="middle" className={s.unit}>
            bar
          </text>
          <g className={s.needle} style={{ transform: `rotate(${needle}deg)` }}>
            <path d="M160 52 L164.5 168 L160 196 L155.5 168 Z" />
          </g>
          <circle cx="160" cy="168" r="11" className={s.hub} />
        </svg>
      </div>

      <div className={s.side}>
        <div className={s.picker} role="radiogroup" aria-label="Pressure rating">
          {RATINGS.map((r) => (
            <button
              key={r}
              type="button"
              role="radio"
              aria-checked={r === rating}
              tabIndex={r === rating ? 0 : -1}
              className={s.pick}
              onClick={() => setRating(r)}
              onKeyDown={(e) => {
                const i = RATINGS.indexOf(r)
                const to = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: RATINGS.length - 1 }[e.key]
                if (to === undefined) return
                e.preventDefault()
                const n = (to + RATINGS.length) % RATINGS.length
                setRating(RATINGS[n])
                ;(e.currentTarget.parentElement?.children[n] as HTMLElement | undefined)?.focus()
              }}
            >
              {r}
            </button>
          ))}
        </div>
        <dl className={s.read} aria-live="polite">
          <div>
            <dt>Working</dt>
            <dd>
              {t.cwp}
              <small>bar</small>
            </dd>
            <dd className={s.how}>What the valve holds in service, at 38 °C.</dd>
          </div>
          <div>
            <dt>Seat test</dt>
            <dd>
              {t.seat}
              <small>bar</small>
            </dd>
            <dd className={s.how}>1.1 times working, each side in turn. No visible leak.</dd>
          </div>
          <div data-hot="true">
            <dt>Shell test</dt>
            <dd>
              {t.shell}
              <small>bar</small>
            </dd>
            <dd className={s.how}>1.5 times working, valve half open. Not a sweat through the casting.</dd>
          </div>
        </dl>
      </div>
    </div>
  )
}
