import { COLLAR, G, LETTERS, PLATE, barPath, dEq, fontState, fracOf, letterTransform, onBarTransform, qEq, stackOffsets, variation } from '@/lib/load'

export const metadata = { title: 'Share image', robots: { index: false, follow: false } }

const KGS = [25, 20, 20]
const T = fracOf(20 + 2 * 65)
const F = fontState(T)
const Q = qEq(T)
const D = dEq(T)
const OFF = stackOffsets(KGS)

/** 1200 × 630 share image, screenshotted by scripts/og.mjs. Covers the site chrome. */
export default function Og() {
  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 100, width: 1200, height: 630, background: '#1F3BFF', color: '#F3F1EA', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', left: 80, top: 64, width: 1040, height: 541, fontSize: 10.4 }}>
        <span style={{ position: 'absolute', left: -200, right: -200, top: `${G.floor}em`, height: 6, background: '#F3F1EA' }} />
        {LETTERS.map((ch, i) => (
          <span key={i} style={{ position: 'absolute', left: 0, top: 0, width: 0, height: 0, transformOrigin: '0 0', transform: letterTransform(i, F[i], Q, D, 0) }}>
            <span style={{ position: 'absolute', left: 0, bottom: '-0.2225em', fontSize: '53.3333em', lineHeight: 1, whiteSpace: 'pre', fontKerning: 'none', fontVariationSettings: variation(F[i]) }}>{ch}</span>
          </span>
        ))}
        <svg viewBox={`0 0 ${G.W} ${G.H}`} preserveAspectRatio="none" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', overflow: 'visible' }}>
          <path d={barPath(Q, D, 0)} fill="none" stroke="#FFD23F" strokeWidth={1.3} />
        </svg>
        {([-1, 1] as const).map((side) => (
          <span key={side}>
            <span style={{ position: 'absolute', left: 0, top: 0, width: `${COLLAR.t}em`, height: `${COLLAR.h}em`, background: '#FFD23F', transform: onBarTransform(side, COLLAR.x, COLLAR.t, COLLAR.h, Q, D, 0) }} />
            {KGS.map((kg, i) => (
              <span key={i} style={{ position: 'absolute', left: 0, top: 0, width: `${PLATE[kg].t}em`, height: `${PLATE[kg].h}em`, borderRadius: '0.38em', background: '#F3F1EA', boxShadow: 'inset 0 0 0 0.14em rgba(11,16,48,.28)', transform: onBarTransform(side, OFF[i], PLATE[kg].t, PLATE[kg].h, Q, D, 0) }} />
            ))}
          </span>
        ))}
      </div>
      <p style={{ position: 'absolute', left: 80, top: 48, margin: 0, fontWeight: 860, fontStretch: '70%', fontSize: 62, lineHeight: 1, textTransform: 'uppercase' }}>Strength gym, Mohali</p>
    </div>
  )
}
