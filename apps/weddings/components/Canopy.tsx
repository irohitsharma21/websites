import type { CSSProperties } from 'react'
import type { FnId } from '@/content/functions'
import { MANDALA_DOTS, MANDALA_RINGS, MANDALA_SIZE, PAISLEY, VINE } from '@/lib/henna'
import c from './canopy.module.css'

const v = (o: Record<string, string | number>) => o as CSSProperties

// ---- haldi: a valance of marigold strings, longest at the edges; turmeric on the wall; diyas ----
const EDGE = [12, 11, 10, 9, 8, 7, 6, 5, 5, 4, 4, 3]
const FRINGE = [3, 4, 3, 2]
const LEN = [...EDGE, ...Array.from({ length: 30 }, (_, i) => FRINGE[i % 4])]
const LEN_PHONE = [9, 8, 7, 8, 6, 7, 5, 6, 5, 4, 5, 4]
const upper = (n: number) => (n >= 4 ? Math.ceil(n / 2) : n)

function Strings({ side }: { side: 'l' | 'r' }) {
  return (
    <div className={`${c.strings} ${side === 'l' ? c.left : c.right}`}>
      {LEN.map((n, i) => {
        const m = LEN_PHONE[i] ?? 2
        return (
          <span key={i} className={c.string} style={v({ '--n': n, '--m': m, '--un': upper(n), '--um': upper(m), '--i': i })}>
            <i className={(i + (side === 'l' ? 1 : 0)) % 3 === 1 ? c.gb : undefined} data-swing="">
              <b />
            </i>
          </span>
        )
      })}
    </div>
  )
}
function Haldi({ stage }: { stage: boolean }) {
  return (
    <div className={c.haldi}>
      {stage && <Strings side="l" />}
      <Strings side="r" />
      {stage && (
        <div className={c.diyas}>
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <span key={i} className={c.diya} style={v({ '--i': i })}>
              <i className={c.halo} />
              <i className={c.flame} />
            </span>
          ))}
        </div>
      )}
    </div>
  )
}

// ---- mehndi: mandalas and a paisley vine, drawn stroke by stroke ----
const PAISLEYS = [
  { x: 680, s: 0.72, rot: 8 },
  { x: 510, s: 0.6, rot: -10 },
  { x: 340, s: 0.5, rot: 6 },
  { x: 170, s: 0.4, rot: -8 },
]
function Mandala({ className, delay = 0 }: { className: string; delay?: number }) {
  const C = MANDALA_SIZE / 2
  return (
    <svg className={className} viewBox={`0 0 ${MANDALA_SIZE} ${MANDALA_SIZE}`} width={MANDALA_SIZE} height={MANDALA_SIZE}>
      <g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
        {MANDALA_RINGS.map((d, i) => (
          <path key={i} d={d} pathLength={1} className={c.draw} style={v({ '--d': `${delay + i * 0.12}s`, '--t': '2.6s' })} />
        ))}
      </g>
      {MANDALA_DOTS.map((ring, i) => (
        <g key={i} className={c.dot} fill="currentColor" style={v({ '--d': `${delay + 0.5 + i * 0.3}s` })}>
          {ring.items.map((p, k) => (
            <circle key={k} cx={p.cx} cy={p.cy} r={ring.r} />
          ))}
        </g>
      ))}
      <circle cx={C} cy={C} r={7} fill="currentColor" />
    </svg>
  )
}
function Mehndi({ stage }: { stage: boolean }) {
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
      <Mandala className={c.mandala} />
      {stage && <Mandala className={`${c.mandala} ${c.mandalaB}`} delay={0.5} />}
    </div>
  )
}

// ---- sangeet: festoon bulbs that come on in turn, mirror-work, and a mirror ball throwing light ----
const LATKAN = [6, 4, 5, 3, 4, 2, 3, 2]
const LATKAN_PHONE = [4, 3, 3, 2, 2, 1, 1, 1]
const SPARKS = [
  [38, 70, 0],
  [86, 84, 1.1],
  [56, 122, 2.1],
  [98, 118, 0.6],
  [24, 100, 1.7],
]
function Sangeet({ stage }: { stage: boolean }) {
  return (
    <div className={c.sangeet}>
      <div className={c.wash} />
      {stage && <div className={c.spots} />}
      {[c.rowB, c.rowA].map((row) => (
        <div key={row} className={`${c.festoon} ${row}`}>
          <i className={c.off} />
          <i className={`${c.on} ${c.onA}`} />
          <i className={`${c.on} ${c.onB}`} />
        </div>
      ))}
      <div className={c.latkans}>
        {LATKAN.map((n, i) => (
          <span key={i} className={c.latkan} style={v({ '--n': n, '--m': LATKAN_PHONE[i] + (stage ? 1 : 0), '--i': i })} data-swing="">
            <i />
          </span>
        ))}
      </div>
      {stage && (
        <div className={c.ballDrop}>
          <svg className={c.ball} viewBox="0 0 120 150" width="120" height="150" data-swing="">
            <defs>
              <pattern id="mb-tiles" width="12" height="12" patternUnits="userSpaceOnUse">
                <rect width="12" height="12" fill="#8E7FA8" />
                <rect x=".7" y=".7" width="5" height="5" fill="#EDE8F5" />
                <rect x="6.7" y=".7" width="5" height="5" fill="#B7ABCB" />
                <rect x=".7" y="6.7" width="5" height="5" fill="#CFC6DE" />
                <rect x="6.7" y="6.7" width="5" height="5" fill="#FBF8FF" />
              </pattern>
              <radialGradient id="mb-shade" cx=".34" cy=".3" r=".78">
                <stop offset="0" stopColor="#FFF" stopOpacity=".55" />
                <stop offset=".35" stopColor="#FFF" stopOpacity="0" />
                <stop offset=".7" stopColor="#5A0A31" stopOpacity=".25" />
                <stop offset="1" stopColor="#3A0620" stopOpacity=".8" />
              </radialGradient>
            </defs>
            <path d="M60 0V34" stroke="#FFC95C" strokeWidth="1.6" />
            <rect x="52" y="28" width="16" height="8" rx="2" fill="#FFC95C" />
            <circle cx="60" cy="92" r="56" fill="url(#mb-tiles)" />
            <rect x="34" y="62" width="5" height="5" fill="#FF7DB0" />
            <rect x="70" y="98" width="5" height="5" fill="#FFD97A" />
            <rect x="46" y="110" width="5" height="5" fill="#FF7DB0" />
            <rect x="82" y="74" width="5" height="5" fill="#FFD97A" />
            <circle cx="60" cy="92" r="56" fill="url(#mb-shade)" />
            {SPARKS.map(([x, y, d], i) => (
              <path key={i} className={c.spark} style={v({ '--d': `${d}s` })} d={`M${x} ${y - 11}Q${x} ${y} ${x + 11} ${y}Q${x} ${y} ${x} ${y + 11}Q${x} ${y} ${x - 11} ${y}Q${x} ${y} ${x} ${y - 11}Z`} fill="#FFFFFF" />
            ))}
          </svg>
        </div>
      )}
    </div>
  )
}

// ---- reception: a floral ceiling, hanging tealights, and a chandelier that is lit candle by candle ----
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
function Blooms({ mirror = false }: { mirror?: boolean }) {
  return (
    <div className={mirror ? c.mirror : c.blooms}>
      {BLOOMS.map((b, i) =>
        mirror && b.x > 520 ? null : (
          <i key={i} className={`${c.bloom} ${c[b.kind]} ${b.x > 430 ? c.far : ''}`} style={v({ '--x': b.x, '--y': b.y, '--r': `${b.r}deg`, '--s': b.s, '--o': b.o })} />
        ),
      )}
    </div>
  )
}
// candle cups of the chandelier: x, y of the cup rim
const CUPS: [number, number][] = [
  [36, 170],
  [100, 196],
  [158, 214],
  [242, 214],
  [300, 196],
  [364, 170],
]
function Chandelier() {
  return (
    <div className={c.chandDrop}>
      <svg className={c.chand} viewBox="0 0 400 330" width="400" height="330" data-swing="">
        <defs>
          <radialGradient id="ch-halo">
            <stop offset="0" stopColor="#FFF1BF" stopOpacity=".95" />
            <stop offset=".3" stopColor="#FFDf8A" stopOpacity=".45" />
            <stop offset="1" stopColor="#FFDF8A" stopOpacity="0" />
          </radialGradient>
        </defs>
        <g fill="none" stroke="#072B22" strokeLinecap="round" strokeLinejoin="round" strokeWidth="7.5" opacity=".9">
          {CUPS.map(([x, y], i) => {
            const dir = x < 200 ? -1 : 1
            return <path key={i} d={`M${200 + dir * 8} 150C${200 + dir * 60} ${y - 70} ${x - dir * 40} ${y + 46} ${x} ${y + 12}`} />
          })}
        </g>
        <g fill="none" stroke="#E9B544" strokeLinecap="round" strokeLinejoin="round" strokeWidth="4">
          {/* the chain runs on above the picture, for the wide screens where the chandelier hangs below the word */}
          <path d="M200 -600V52" strokeDasharray="7 5" />
          {CUPS.map(([x, y], i) => {
            const dir = x < 200 ? -1 : 1
            return <path key={i} d={`M${200 + dir * 8} 150C${200 + dir * 60} ${y - 70} ${x - dir * 40} ${y + 46} ${x} ${y + 12}`} />
          })}
          {CUPS.slice(0, -1).map(([x, y], i) => {
            const [nx, ny] = CUPS[i + 1]
            return <path key={i} d={`M${x} ${y + 16}Q${(x + nx) / 2} ${Math.max(y, ny) + 62} ${nx} ${ny + 16}`} strokeWidth="3" strokeDasharray=".1 8" />
          })}
        </g>
        <g fill="#E9B544" stroke="#072B22" strokeWidth="2.5" strokeLinejoin="round" paintOrder="stroke">
          <ellipse cx="200" cy="56" rx="16" ry="6" />
          <path d="M200 58C186 78 184 96 194 108C176 122 172 156 200 178C228 156 224 122 206 108C216 96 214 78 200 58Z" />
          <path d="M166 186Q200 236 234 186Z" />
          <circle cx="200" cy="228" r="7" />
          <path d="M200 238l7 16l-7 18l-7-18Z" fill="#FFF6EA" />
          {CUPS.map(([x, y], i) => (
            <g key={i}>
              <path d={`M${x - 13} ${y + 4}Q${x} ${y + 26} ${x + 13} ${y + 4}Z`} />
              <rect x={x - 4.5} y={y - 22} width="9" height="27" rx="2" fill="#FFF6EA" />
              <path d={`M${x} ${y + 24}l5 12l-5 13l-5-13Z`} fill="#FFF6EA" />
            </g>
          ))}
        </g>
        {CUPS.map(([x, y], i) => (
          <g key={i}>
            <circle className={c.chHalo} cx={x} cy={y - 34} r="46" fill="url(#ch-halo)" style={v({ '--i': i })} />
            <path className={c.chFlame} style={v({ '--i': i })} d={`M${x} ${y - 46}C${x + 5} ${y - 38} ${x + 7} ${y - 33} ${x + 7} ${y - 29}A7 7 0 0 1 ${x - 7} ${y - 29}C${x - 7} ${y - 33} ${x - 4} ${y - 37} ${x} ${y - 46}Z`} fill="#FFC64A" />
          </g>
        ))}
      </svg>
    </div>
  )
}
function Reception({ stage }: { stage: boolean }) {
  return (
    <div className={c.reception}>
      {stage && <div className={c.pool} />}
      {LIGHTS.map((t, i) => (
        <span key={i} className={`${c.tealight} ${t.m ? '' : c.far}`} style={v({ '--x': t.x, '--l': stage ? t.l : Math.round(t.l * 0.6), '--m': stage ? t.m || t.l : Math.round((t.m || t.l) * 0.7), '--i': i })} data-swing="">
          <i className={c.thread} />
          <i className={c.halo} />
          <i className={c.orb} />
          <i className={c.flame} />
        </span>
      ))}
      {stage && <Chandelier />}
      {stage && <Blooms mirror />}
      <Blooms />
    </div>
  )
}

/** What is on the wall behind the big name: for haldi, turmeric thrown at it. */
export function Backdrop({ fn, late = false, still = false }: { fn: FnId; late?: boolean; still?: boolean }) {
  if (fn !== 'haldi') return null
  return (
    <div className={`${c.backdrop} ${late ? c.late : ''} ${still ? c.still : ''}`} aria-hidden="true">
      <i className={`${c.splash} ${c.s1}`} />
      <i className={`${c.splash} ${c.s2}`} />
      <i className={`${c.splash} ${c.s3}`} />
    </div>
  )
}

const SETS: Record<FnId, (p: { stage: boolean }) => React.JSX.Element> = { haldi: Haldi, mehndi: Mehndi, sangeet: Sangeet, reception: Reception }

/**
 * The ornaments that hang over a scene. `stage` is the full first-screen dressing; without it, a corner set.
 * `late` waits for the change-over cloth to pass; `live` means a script is swinging the hanging pieces;
 * `dressed` means everything is already up and lit, and only keeps moving.
 */
export function Canopy({ fn, stage = false, leaving = false, late = false, still = false, live = false, dressed = false }: { fn: FnId; stage?: boolean; leaving?: boolean; late?: boolean; still?: boolean; live?: boolean; dressed?: boolean }) {
  const Set = SETS[fn]
  return (
    <div className={`${c.canopy} ${stage ? c.stage : c.side} ${leaving ? c.leaving : ''} ${late ? c.late : ''} ${still ? c.still : ''} ${live ? c.live : ''} ${dressed ? c.dressed : ''}`} aria-hidden="true">
      <Set stage={stage} />
    </div>
  )
}

// ---- the same garlands and lamps, for the plain sections: they hang or stand in padding kept clear of text ----
const VALANCE = [4, 3, 4, 2, 3, 2, 4, 3, 2, 3]
export function Valance() {
  return (
    <div className={`${c.canopy} ${c.dressed} ${c.valance}`} aria-hidden="true">
      <div className={`${c.strings} ${c.right}`}>
        {Array.from({ length: 56 }, (_, i) => {
          const n = VALANCE[i % VALANCE.length]
          return (
            <span key={i} className={c.string} style={v({ '--n': n, '--m': n, '--un': upper(n), '--um': upper(n), '--i': i })}>
              <i className={i % 3 === 1 ? c.gb : undefined} data-swing="">
                <b />
              </i>
            </span>
          )
        })}
      </div>
    </div>
  )
}
export function DiyaRow() {
  return (
    <div className={`${c.canopy} ${c.dressed} ${c.shelf}`} aria-hidden="true">
      <div className={c.diyas}>
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <span key={i} className={c.diya} style={v({ '--i': i })}>
            <i className={c.halo} />
            <i className={c.flame} />
          </span>
        ))}
      </div>
    </div>
  )
}
