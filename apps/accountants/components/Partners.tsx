'use client'
// Each partner's page: a rubber stamp comes down, leaves its mark and steps aside. Press the stamp to do it again.
import { useState } from 'react'
import { prefersReducedMotion } from '@rohit/kit/reduced-motion'
import images from '@/content/images.json'
import { firm } from '@/content/firm'
import { useSeen } from '@/lib/scroll'
import s from './Partners.module.css'

type Img = { src: string; w: number; h: number; widths: number[] }
const MARKS = [
  { img: 'stamp-red', top: 'READ AND SIGNED', short: 'M. KATHURIA', does: 'Reads your income tax return and audit report line by line, and signs them.' },
  { img: 'stamp-green', top: 'CHECKED AND FILED', short: 'D. BISHT', does: 'Checks your GST, payroll and company filings against your books before they go in.' },
]

function Page({ i }: { i: number }) {
  const p = firm.partners[i]
  const m = MARKS[i]
  const im = (images as unknown as Record<string, Img>)[m.img]
  const [ref, seen] = useSeen<HTMLLIElement>('0px 0px -34% 0px')
  const [n, setN] = useState(0)
  const [reached, setReached] = useState(false) // by keyboard, before the page has scrolled far enough
  const set = (ext: string) => im.widths.map((w) => `${im.src}-${w}.${ext} ${w}w`).join(', ')
  return (
    <li ref={ref} className={s.page} data-tone={i ? 'green' : 'red'} data-in={seen || reached || undefined}>
      <h3 className={s.name}>{p.name}</h3>
      <p className={s.work}>{p.work}</p>
      <p className={s.does}>{m.does}</p>
      <div className={s.pad} data-again={n ? (n % 2 ? 'a' : 'b') : undefined}>
        <svg className={s.mark} viewBox="0 0 330 150" aria-hidden="true" focusable="false">
          <filter id={`ink-${i}`} x="-5%" y="-5%" width="110%" height="110%">
            <feTurbulence type="fractalNoise" baseFrequency="0.55" numOctaves="2" seed={i + 3} result="n" />
            <feDisplacementMap in="SourceGraphic" in2="n" scale="3.4" result="d" />
            <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -9 6.1" result="holes" />
            <feComposite in="d" in2="holes" operator="in" />
          </filter>
          <g filter={`url(#ink-${i})`} fill="none" stroke="currentColor">
            <rect x="6" y="6" width="318" height="138" rx="5" strokeWidth="6" />
            <rect x="15" y="15" width="300" height="120" rx="2" strokeWidth="2" />
            <g fill="currentColor" stroke="none" textAnchor="middle" className={s.markText}>
              <text x="165" y="48" fontSize="25" textLength="240" lengthAdjust="spacingAndGlyphs">
                {m.top}
              </text>
              <text x="165" y="99" fontSize="52" textLength="272" lengthAdjust="spacingAndGlyphs">
                {m.short}
              </text>
              <text x="165" y="124" fontSize="18" textLength="150" lengthAdjust="spacingAndGlyphs">
                PARTNER
              </text>
            </g>
          </g>
        </svg>
        <button type="button" className={s.stamp} onFocus={() => setReached(true)} onClick={() => !prefersReducedMotion() && setN(n + 1)} aria-label={`Press ${p.name}’s stamp again`}>
          <picture>
            <source type="image/avif" srcSet={set('avif')} sizes="(min-width: 980px) 250px, 40vw" />
            <img src={`${im.src}-${im.widths[0]}.webp`} srcSet={set('webp')} sizes="(min-width: 980px) 250px, 40vw" width={im.w} height={im.h} alt="" loading="lazy" decoding="async" />
          </picture>
        </button>
      </div>
    </li>
  )
}

export function Partners() {
  return (
    <ul className={s.pages}>
      <Page i={0} />
      <Page i={1} />
    </ul>
  )
}
