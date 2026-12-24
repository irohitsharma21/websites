'use client'
import Link from 'next/link'
import { useEffect, useRef, type ReactNode } from 'react'
import { Bus, Hills } from './World'
import s from './day.module.css'

export interface Stop {
  id: string
  time: string
  ampm: string
  scene: string
  q: string
  a: string
  more: string
  href: string
  go: string
  art: 'bell' | 'coins' | 'form' | 'bus' | 'lamp'
}

/* The sky through the day: [progress, top colour, horizon colour]. Scroll position picks the moment. */
const SKY: [number, number[], number[]][] = [
  [0, [88, 184, 255], [191, 227, 255]],
  [0.3, [36, 150, 240], [150, 212, 255]],
  [0.56, [78, 164, 236], [255, 224, 160]],
  [0.78, [236, 98, 84], [255, 190, 110]],
  [0.94, [14, 25, 66], [35, 58, 138]],
  [1, [14, 25, 66], [35, 58, 138]],
]
function skyAt(p: number): [string, string] {
  let i = 0
  while (i < SKY.length - 2 && p > SKY[i + 1][0]) i++
  const [p0, t0, b0] = SKY[i]
  const [p1, t1, b1] = SKY[i + 1]
  const k = Math.min(1, Math.max(0, (p - p0) / (p1 - p0 || 1)))
  const mix = (a: number[], b: number[]) => `rgb(${a.map((v, j) => Math.round(v + (b[j] - v) * k)).join(',')})`
  return [mix(t0, t1), mix(b0, b1)]
}

function Coin({ x, y, i, mark }: { x: number; y: number; i: number; mark?: boolean }) {
  return (
    <g className={s.coin} style={{ animationDelay: `${i * 70}ms` }}>
      <ellipse cx={x} cy={y + 9} rx="46" ry="14" fill="#d9981a" />
      <rect x={x - 46} y={y} width="92" height="9" fill="#d9981a" />
      <ellipse cx={x} cy={y} rx="46" ry="14" fill="#ffc83d" />
      {mark ? (
        <text x={x} y={y + 6} textAnchor="middle" fontSize="17" fontWeight="800" fill="#9a6a05">
          ₹
        </text>
      ) : null}
    </g>
  )
}

const art: Record<Stop['art'], ReactNode> = {
  bell: (
    <svg viewBox="0 0 400 300" aria-hidden="true" focusable="false">
      <circle cx="200" cy="156" r="122" fill="#ffd75e" />
      <path className={s.ringA} d="M70 118c-18 24-18 56 0 80M330 118c18 24 18 56 0 80" stroke="#14235a" strokeWidth="9" strokeLinecap="round" fill="none" />
      <path className={s.ringB} d="M38 96c-30 42-30 90 0 126M362 96c30 42 30 90 0 126" stroke="#14235a" strokeWidth="9" strokeLinecap="round" fill="none" opacity="0.45" />
      <g className={s.bell}>
        <path d="M200 28v30" stroke="#14235a" strokeWidth="9" strokeLinecap="round" />
        <path d="M116 216c17-23 23-50 23-91a61 61 0 0 1 122 0c0 41 6 68 23 91z" fill="#14235a" />
        <path d="M141 124a60 60 0 0 1 35-53" stroke="#3f63c4" strokeWidth="10" strokeLinecap="round" fill="none" />
        <circle cx="200" cy="234" r="18" fill="#d7263d" />
      </g>
    </svg>
  ),
  coins: (
    <svg viewBox="0 0 400 300" aria-hidden="true" focusable="false">
      <rect x="0" y="246" width="400" height="54" fill="#2a8259" />
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <Coin key={`a${i}`} x={90} y={236 - i * 19} i={i} mark={i === 6} />
      ))}
      {[0, 1, 2, 3].map((i) => (
        <Coin key={`b${i}`} x={200} y={236 - i * 19} i={i + 7} mark={i === 3} />
      ))}
      {[0, 1, 2, 3].map((i) => (
        <Coin key={`c${i}`} x={310} y={236 - i * 19} i={i + 11} mark={i === 3} />
      ))}
      <g fontSize="17" fontWeight="700" fill="#fff" textAnchor="middle">
        <text x="90" y="282">April</text>
        <text x="200" y="282">August</text>
        <text x="310" y="282">December</text>
      </g>
    </svg>
  ),
  form: (
    <svg viewBox="0 0 400 300" aria-hidden="true" focusable="false">
      <g transform="rotate(-6 200 150)">
        <rect x="112" y="30" width="186" height="246" rx="12" fill="#b81d32" transform="translate(8 8)" />
        <rect x="112" y="30" width="186" height="246" rx="12" fill="#fff" />
        <rect x="130" y="50" width="96" height="14" rx="7" fill="#14235a" />
        {[0, 1, 2, 3].map((i) => (
          <g key={i}>
            <rect x="130" y={90 + i * 44} width="24" height="24" rx="6" fill="#eaf5ff" stroke="#14235a" strokeWidth="3" />
            <path className={s.tick} style={{ animationDelay: `${300 + i * 180}ms` }} d={`M135 ${102 + i * 44}l6 7l10-13`} fill="none" stroke="#1f6b4a" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" pathLength="1" />
            <rect x="168" y={96 + i * 44} width={i % 2 ? 84 : 108} height="10" rx="5" fill="#c9d4ee" />
          </g>
        ))}
      </g>
      <g className={s.pencil}>
        <path d="M300 84l34 12l-46 134l-34-12z" fill="#ffc83d" />
        <path d="M254 218l34 12l-26 34z" fill="#fff1cf" />
        <path d="M262 264l-2-18l14 5z" fill="#14235a" />
        <path d="M300 84l34 12l5-15l-34-12z" fill="#14235a" />
      </g>
    </svg>
  ),
  bus: (
    <svg viewBox="0 0 400 300" aria-hidden="true" focusable="false">
      <g fill="none" stroke="#fff" strokeWidth="5" strokeDasharray="4 14" strokeLinecap="round">
        <circle cx="70" cy="250" r="110" />
        <circle cx="70" cy="250" r="210" />
        <circle cx="70" cy="250" r="310" />
      </g>
      <g fontSize="17" fontWeight="800" fill="#14235a">
        <text x="150" y="160">4 km</text>
        <text x="232" y="92">8 km</text>
        <text x="318" y="38">12 km</text>
      </g>
      <rect x="0" y="252" width="400" height="48" fill="#26346f" />
      <path d="M0 276h400" stroke="#fff" strokeWidth="4" strokeDasharray="24 30" />
      <path d="M36 252v-44h68v44z" fill="#fff1cf" />
      <path d="M26 212l44-34l44 34z" fill="#d7263d" />
      <path d="M60 252v-22a10 10 0 0 1 20 0v22z" fill="#14235a" />
    </svg>
  ),
  lamp: (
    <svg viewBox="0 0 400 300" aria-hidden="true" focusable="false">
      <circle cx="330" cy="60" r="30" fill="#ffc83d" />
      <circle cx="316" cy="52" r="26" fill="#14235a" />
      {[
        [40, 40],
        [96, 84],
        [170, 34],
        [240, 96],
        [372, 130],
        [60, 150],
      ].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={i % 2 ? 3 : 4} fill="#fff" opacity="0.8" />
      ))}
      <defs>
        <linearGradient id="sg-lamp" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffd75e" stopOpacity="0.9" />
          <stop offset="1" stopColor="#ffd75e" stopOpacity="0.16" />
        </linearGradient>
      </defs>
      <path className={s.glow} d="M150 120L48 262h270z" fill="url(#sg-lamp)" />
      <rect x="0" y="262" width="400" height="38" fill="#7a5230" />
      <path d="M118 262c40-18 70-18 82-4c12-14 42-14 82 4z" fill="#fff" />
      <path d="M200 258v-18" stroke="#c9d4ee" strokeWidth="3" />
      <path d="M300 262h64M332 262V150L196 92" fill="none" stroke="#3f63c4" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M112 132l64-72l44 50z" fill="#d7263d" />
      <circle cx="158" cy="124" r="13" fill="#ffd75e" />
    </svg>
  ),
}

export function DayJourney({ stops }: { stops: Stop[] }) {
  const root = useRef<HTMLElement | null>(null)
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
      const d = Math.min(1, p / 0.82)
      el.style.setProperty('--sun-x', (8 + d * 78).toFixed(2) + 'vw')
      el.style.setProperty('--sun-y', (70 - Math.sin(Math.PI * d) * 56 + (p > 0.82 ? (p - 0.82) * 260 : 0)).toFixed(2) + 'vh')
      el.style.setProperty('--night', Math.min(1, Math.max(0, (p - 0.8) / 0.14)).toFixed(3))
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) e.target.setAttribute('data-in', '')
      },
      { threshold: 0.3 },
    )
    el.querySelectorAll('[data-stop]').forEach((n) => io.observe(n))
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    update()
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
        <Hills className={s.hills} />
        <div className={s.dusk} />
      </div>
      <div className={s.flow}>
        <header className={`wrap ${s.head}`}>
          <h2 id="day-h">One school day. Five answers.</h2>
          <p>Scroll from the first bell to the evening lamps.</p>
        </header>
        {stops.map((st) => (
          <article key={st.id} className={`wrap ${s.stop}`} data-stop data-art={st.art}>
            <p className={s.big} aria-hidden="true">
              {st.time}
              <small>{st.ampm}</small>
            </p>
            <div className={s.card}>
              <div className={s.art}>
                {art[st.art]}
                {st.art === 'bus' ? <Bus className={s.artBus} /> : null}
              </div>
              <div className={s.text}>
                <p className={s.when}>
                  {st.time} {st.ampm} · {st.scene}
                </p>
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
