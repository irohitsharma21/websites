// The paper-cut campus: every piece is drawn here, by hand, as inline SVG. Each piece is its own layer so the
// scene can be given depth (pointer and scroll parallax) and its own small life (sway, swing, drive, drift).
import type { CSSProperties } from 'react'
import s from './world.module.css'

const LEAFLET = 'M0 0C-17-3-21-24-7-31C-3-33-1-36 0-42C1-36 3-33 7-31C21-24 17-3 0 0Z'

// Small deterministic generator so the leaves land in the same places on server and client.
function rng(seed: number) {
  let a = seed
  return () => {
    a = (a * 1664525 + 1013904223) % 4294967296
    return a / 4294967296
  }
}

export function Tree({ className, seed = 7, night = false }: { className?: string; seed?: number; night?: boolean }) {
  const r = rng(seed)
  const tones = night ? ['#22357f', '#2a3f90', '#33499f', '#1b2b6b'] : ['#2a8259', '#3c9a6b', '#4fae7c', '#63bd8c']
  const base = night ? ['#141f52', '#18265f', '#1d2c6b', '#22357f'] : ['#1a5f41', '#1f6b4a', '#237450', '#2a8259']
  const blobs = [
    [210, 215, 172, 0],
    [104, 276, 106, 1],
    [322, 262, 102, 1],
    [146, 168, 112, 2],
    [280, 158, 116, 2],
    [206, 112, 100, 3],
  ]
  const leaves: { x: number; y: number; a: number; k: number; t: number }[] = []
  for (let i = 0; i < 46; i++) {
    const ang = r() * Math.PI * 2
    const rad = Math.sqrt(r()) * 168
    leaves.push({
      x: Math.round(210 + Math.cos(ang) * rad * 1.02),
      y: Math.round(205 + Math.sin(ang) * rad * 0.86),
      a: Math.round(140 + r() * 80),
      k: Number((0.7 + r() * 0.7).toFixed(2)),
      t: Math.floor(r() * 4),
    })
  }
  return (
    <svg className={className} viewBox="-6 0 432 640" overflow="visible" aria-hidden="true" focusable="false">
      <path d="M192 640C198 560 184 500 202 420C210 380 204 330 208 280H234C232 340 242 390 238 430C230 510 246 570 244 640Z" fill={night ? '#0b1338' : '#7a5230'} />
      <path d="M214 410C180 366 150 344 116 326M228 392C262 346 292 336 326 306" fill="none" stroke={night ? '#0b1338' : '#7a5230'} strokeWidth="15" strokeLinecap="round" />
      <g>
        {blobs.map(([cx, cy, rad, t], i) => (
          <circle key={i} cx={cx} cy={cy} r={rad} fill={base[t]} />
        ))}
        {leaves.map((l, i) => (
          <path key={i} d={LEAFLET} fill={tones[l.t]} transform={`translate(${l.x} ${l.y}) rotate(${l.a}) scale(${l.k})`} />
        ))}
      </g>
    </svg>
  )
}

export function School({ className, night = false }: { className?: string; night?: boolean }) {
  const wall = night ? '#b9c2ec' : '#fff1cf'
  const wall2 = night ? '#c9d0f2' : '#fff7e2'
  const trim = night ? '#8f9bd6' : '#ead6a2'
  const arch = night ? '#6c79bd' : '#d9bc7a'
  const win = night ? '#ffc83d' : '#2d4fa8'
  const xs = [58, 130, 202, 274, 346, 610, 682, 754, 826, 898]
  return (
    <svg className={className} viewBox="0 -64 1000 494" aria-hidden="true" focusable="false">
      <rect x="30" y="190" width="940" height="240" fill={wall} />
      <rect x="30" y="302" width="940" height="9" fill={trim} />
      <rect x="12" y="166" width="976" height="32" rx="5" fill="#d7263d" />
      <rect x="12" y="192" width="976" height="8" fill="#b81d32" />
      {xs.map((x, i) => (
        <g key={x}>
          <path d={`M${x} 286v-44a22 22 0 0 1 44 0v44z`} fill={win} className={night ? s.lit : undefined} style={night ? ({ '--i': i } as CSSProperties) : undefined} />
          <rect x={x - 5} y="286" width="54" height="7" rx="2" fill={trim} />
          <path d={`M${x - 2} 430v-78a24 24 0 0 1 48 0v78z`} fill={arch} />
        </g>
      ))}
      <rect x="418" y="70" width="164" height="360" fill={wall2} />
      <path d="M400 80L500 4L600 80Z" fill="#d7263d" />
      <rect x="400" y="74" width="200" height="13" rx="3" fill="#b81d32" />
      <path d="M500 4V-50" stroke="#14235a" strokeWidth="4" strokeLinecap="round" />
      <path className={s.flag} d="M502 -48L552 -36L502 -22Z" fill="#ffc83d" />
      <path d="M468 172v-36a32 32 0 0 1 64 0v36z" fill="#14235a" />
      <g className={s.bell}>
        <path d="M500 106v10" stroke="#ffc83d" strokeWidth="3" strokeLinecap="round" />
        <path d="M483 154c3-7 4-12 4-21a13 13 0 0 1 26 0c0 9 1 14 4 21z" fill="#ffc83d" />
        <circle cx="500" cy="158" r="5" fill="#ffc83d" />
      </g>
      <circle cx="500" cy="226" r="27" fill="#fff" stroke="#14235a" strokeWidth="6" />
      <path d="M500 226V208M500 226L513 232" stroke="#14235a" strokeWidth="4.500" strokeLinecap="round" />
      <rect x="430" y="270" width="140" height="28" rx="5" fill="#14235a" />
      <text x="500" y="289" textAnchor="middle" fontSize="13.500" fontWeight="700" fill="#fff" letterSpacing="1.200">
        SHEESHAM GROVE
      </text>
      <path d="M460 430v-84a40 40 0 0 1 80 0v84z" fill="#14235a" />
      <path d="M500 310v120" stroke={night ? '#ffc83d' : '#2d4fa8'} strokeWidth="3" />
      <rect x="442" y="418" width="116" height="12" fill={trim} />
      {[70, 150, 250, 330, 640, 720, 820, 910].map((x, i) => (
        <circle key={x} cx={x} cy="436" r={i % 2 ? 26 : 34} fill={night ? (i % 2 ? '#22357f' : '#1b2b6b') : i % 2 ? '#3c9a6b' : '#2a8259'} />
      ))}
    </svg>
  )
}

export function Bus({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 300 132" aria-hidden="true" focusable="false">
      <rect x="6" y="12" width="286" height="92" rx="20" fill="#ffc83d" />
      <rect x="6" y="64" width="286" height="11" fill="#14235a" />
      {[24, 70, 116, 162, 208].map((x) => (
        <rect key={x} x={x} y="26" width="36" height="28" rx="6" fill="#eaf5ff" />
      ))}
      <rect x="252" y="26" width="32" height="32" rx="7" fill="#eaf5ff" />
      <text x="138" y="95" textAnchor="middle" fontSize="13" fontWeight="700" fill="#14235a" letterSpacing="1.500">
        SCHOOL BUS
      </text>
      <circle cx="285" cy="88" r="5" fill="#fff" />
      {[72, 228].map((x) => (
        <g key={x}>
          <circle cx={x} cy="104" r="22" fill="#14235a" />
          <g className={s.wheel}>
            <circle cx={x} cy="104" r="10" fill="#eaf5ff" />
            <path d={`M${x - 10} 104h20M${x} 94v20`} stroke="#14235a" strokeWidth="3" />
          </g>
        </g>
      ))}
    </svg>
  )
}

export function Kite({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 140 300" aria-hidden="true" focusable="false">
      <path d="M70 128C40 170 96 196 62 236S84 284 70 298" fill="none" stroke="#14235a" strokeWidth="2.500" strokeLinecap="round" />
      <path d="M70 6L18 66L70 130Z" fill="#d7263d" />
      <path d="M70 6L122 66L70 130Z" fill="#ffc83d" />
      <path d="M70 6V130M18 66H122" stroke="#14235a" strokeWidth="2.500" />
      <path d="M52 176l22-6-6 20zM78 232l-22-4 8 18z" fill="#d7263d" />
    </svg>
  )
}

export function Cloud({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 200 90" aria-hidden="true" focusable="false">
      <path d="M44 86H160a24 24 0 0 0 4-47a30 30 0 0 0-46-18a36 36 0 0 0-66 10a28 28 0 0 0-8 55z" fill="#fff" />
    </svg>
  )
}

export function Hills({ className, night = false }: { className?: string; night?: boolean }) {
  return (
    <svg className={className} viewBox="0 0 1440 200" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <path d="M0 200V96q70-80 150-14q60-70 140-8q70-76 160-6q56-66 136-10q76-84 168-4q60-70 150-12q64-72 150-6q70-78 160-8q60-64 126-12q50-40 100-10V200Z" fill={night ? '#1d2c6b' : '#8fd6b4'} />
      <path d="M0 200V150q90-70 190-16q80-60 170-10q90-66 200-8q70-56 160-12q100-70 210-6q80-58 170-12q90-60 190-8q70-40 150-6V200Z" fill={night ? '#18265f' : '#5fc08f'} />
    </svg>
  )
}

export function LooseLeaf({ className, fill = '#3c9a6b', style }: { className?: string; fill?: string; style?: CSSProperties }) {
  return (
    <svg className={className} style={style} viewBox="-22 -44 44 46" aria-hidden="true" focusable="false">
      <path d={LEAFLET} fill={fill} />
    </svg>
  )
}
