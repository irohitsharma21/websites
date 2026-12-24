import type { CSSProperties } from 'react'
import type { FnId } from '@/content/functions'
import { MANDALA_DOTS, MANDALA_RINGS, MANDALA_SIZE, PAISLEY, VINE } from '@/lib/henna'
import c from './canopy.module.css'

const v = (o: Record<string, string | number>) => o as CSSProperties

// ---- haldi: marigold strings, longest at the right edge, a short fringe everywhere else ----
const FRINGE = [2, 3, 2, 1]
const LEN = [11, 10, 9, 8, 7, 6, 5, 4, 4, 3, 3, 2, ...Array.from({ length: 44 }, (_, i) => FRINGE[i % 4])]
const LEN_PHONE = [9, 8, 7, 6, 5, 4, 3, 3, 2, 2, 2, 1]

function Haldi() {
  return (
    <div className={c.haldi}>
      {LEN.map((n, i) => (
        <span key={i} className={c.string} style={v({ '--n': n, '--m': LEN_PHONE[i] ?? 1, '--i': i })}>
          <i className={`${i % 3 === 1 ? c.gb : ''} ${n >= 4 ? c.sway : ''}`} />
        </span>
      ))}
    </div>
  )
}

// ---- mehndi: a mandala in the corner and a paisley vine, drawn stroke by stroke ----
const PAISLEYS = [
  { x: 680, s: 0.72, rot: 8 },
  { x: 510, s: 0.6, rot: -10 },
  { x: 340, s: 0.5, rot: 6 },
  { x: 170, s: 0.4, rot: -8 },
]
function Mehndi() {
  const C = MANDALA_SIZE / 2
  return (
    <div className={c.mehndi}>
      <svg className={c.vine} viewBox="0 0 850 260" width="850" height="260">
        <g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
          {[0, 1, 2, 3, 4].map((j) => {
            const d = 0.55 + j * 0.34
            return (
              <g key={j} transform={`translate(${850 - 170 * (j + 1)} 0)`}>
                <path d={VINE.stem} pathLength={1} className={c.draw} style={v({ '--d': `${d}s`, '--t': '.8s' })} />
                <path d={VINE.leaf} pathLength={1} className={c.draw} style={v({ '--d': `${d + 0.3}s`, '--t': '.6s' })} />
                <path d={VINE.vein} pathLength={1} className={c.draw} style={v({ '--d': `${d + 0.6}s`, '--t': '.3s' })} />
                <path d={VINE.curl} pathLength={1} className={c.draw} style={v({ '--d': `${d + 0.45}s`, '--t': '.6s' })} />
                <g className={c.dot} fill="currentColor" stroke="none" style={v({ '--d': `${d + 0.8}s` })}>
                  {VINE.dots.map(([x, y], k) => (
                    <circle key={k} cx={x} cy={y} r={2.8} />
                  ))}
                </g>
              </g>
            )
          })}
          {PAISLEYS.map((p, j) => {
            const d = 0.9 + j * 0.34
            return (
              <g key={j} transform={`translate(${p.x} 62) rotate(${p.rot}) scale(${p.s}) translate(-88 -8)`}>
                <path d={PAISLEY.outer} pathLength={1} className={c.draw} style={v({ '--d': `${d}s`, '--t': '1s' })} />
                <path d={PAISLEY.inner} pathLength={1} className={c.draw} style={v({ '--d': `${d + 0.45}s`, '--t': '.8s' })} />
                <path d={PAISLEY.eye} pathLength={1} className={c.draw} style={v({ '--d': `${d + 0.8}s`, '--t': '.7s' })} />
                <g className={c.dot} fill="currentColor" stroke="none" style={v({ '--d': `${d + 1.1}s` })}>
                  {PAISLEY.dots.map(([x, y], k) => (
                    <circle key={k} cx={x} cy={y} r={k === PAISLEY.dots.length - 1 ? 4 : 3.2} />
                  ))}
                </g>
              </g>
            )
          })}
        </g>
      </svg>
      <svg className={c.mandala} viewBox={`0 0 ${MANDALA_SIZE} ${MANDALA_SIZE}`} width={MANDALA_SIZE} height={MANDALA_SIZE}>
        <g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
          {MANDALA_RINGS.map((d, i) => (
            <path key={i} d={d} pathLength={1} className={c.draw} style={v({ '--d': `${i * 0.12}s`, '--t': '2.6s' })} />
          ))}
        </g>
        {MANDALA_DOTS.map((ring, i) => (
          <g key={i} className={c.dot} fill="currentColor" style={v({ '--d': `${0.5 + i * 0.3}s` })}>
            {ring.items.map((p, k) => (
              <circle key={k} cx={p.cx} cy={p.cy} r={ring.r} />
            ))}
          </g>
        ))}
        <circle cx={C} cy={C} r={7} fill="currentColor" />
      </svg>
    </div>
  )
}

// ---- sangeet: festoon bulbs that come on in turn, and mirror-work that catches them ----
const LATKAN = [6, 4, 5, 3, 4, 2, 3, 2]
const LATKAN_PHONE = [4, 3, 3, 2, 2, 1, 1, 1]
function Sangeet() {
  return (
    <div className={c.sangeet}>
      <div className={c.wash} />
      {[c.rowB, c.rowA].map((row) => (
        <div key={row} className={`${c.festoon} ${row}`}>
          <i className={c.off} />
          <i className={`${c.on} ${c.onA}`} />
          <i className={`${c.on} ${c.onB}`} />
        </div>
      ))}
      <div className={c.latkans}>
        {LATKAN.map((n, i) => (
          <span key={i} className={c.latkan} style={v({ '--n': n, '--m': LATKAN_PHONE[i], '--i': i })}>
            <i />
          </span>
        ))}
      </div>
    </div>
  )
}

// ---- reception: a floral ceiling that blooms from the corner, and hanging tealights ----
function mulberry32(seed: number) {
  let a = seed
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
type Bloom = { kind: 'sprig' | 'rose' | 'blossom' | 'dahlia'; x: number; y: number; r: number; s: number; o: number }
const BLOOMS: Bloom[] = (() => {
  const rnd = mulberry32(11)
  const out: Bloom[] = []
  for (let i = 0; i < 66; i++) {
    const x = Math.round(i < 38 ? -24 + rnd() * 560 : 520 + rnd() * 980)
    const maxY = 150 * Math.exp(-x / 420) + 30
    const y = Math.round(-30 + rnd() * maxY)
    const t = rnd()
    const kind: Bloom['kind'] = t < 0.22 ? 'sprig' : t < 0.54 ? 'rose' : t < 0.82 ? 'blossom' : 'dahlia'
    const s = Number((0.85 + rnd() * 0.5).toFixed(2))
    out.push({ kind, x, y, r: Math.round(rnd() * 360), s, o: Math.round(Math.hypot(x, y * 2) * 0.9) })
  }
  const z = { sprig: 0, rose: 1, dahlia: 2, blossom: 3 }
  return out.sort((a, b) => z[a.kind] - z[b.kind])
})()
const LIGHTS = [
  { x: 30, l: 250, m: 190 },
  { x: 120, l: 165, m: 120 },
  { x: 214, l: 305, m: 150 },
  { x: 312, l: 205, m: 90 },
  { x: 424, l: 140, m: 0 },
  { x: 548, l: 165, m: 0 },
  { x: 690, l: 120, m: 0 },
]
function Reception() {
  return (
    <div className={c.reception}>
      {LIGHTS.map((t, i) => (
        <span key={i} className={`${c.tealight} ${t.m ? '' : c.far}`} style={v({ '--x': t.x, '--l': t.l, '--m': t.m || t.l, '--i': i })}>
          <i className={c.thread} />
          <i className={c.halo} />
          <i className={c.orb} />
          <i className={c.flame} />
        </span>
      ))}
      {BLOOMS.map((b, i) => (
        <i key={i} className={`${c.bloom} ${c[b.kind]} ${b.x > 430 ? c.far : ''}`} style={v({ '--x': b.x, '--y': b.y, '--r': `${b.r}deg`, '--s': b.s, '--o': b.o })} />
      ))}
    </div>
  )
}

const SETS: Record<FnId, () => React.JSX.Element> = { haldi: Haldi, mehndi: Mehndi, sangeet: Sangeet, reception: Reception }

/** The ornaments that hang under the bar. `late` waits for the change-over cloth to pass before arriving. */
export function Canopy({ fn, leaving = false, late = false, still = false }: { fn: FnId; leaving?: boolean; late?: boolean; still?: boolean }) {
  const Set = SETS[fn]
  return (
    <div className={`${c.canopy} ${leaving ? c.leaving : ''} ${late ? c.late : ''} ${still ? c.still : ''}`} aria-hidden="true">
      <Set />
    </div>
  )
}
