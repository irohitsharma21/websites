import type { ReactNode } from 'react'
import { H, W, XS, YS } from '@/lib/route'

// The invented neighbourhood, drawn once from the street grid: white streets, grey blocks with plots,
// a park, a talab, the mandi, a school and the railway. No tiles, no real place.
const HW = 9
const xe = [-30, ...XS, W + 30]
const ye = [-30, ...YS, H + 30]
const SPECIAL: Record<string, 'park' | 'talab' | 'mandi' | 'school'> = { '4-5': 'park', '1-6': 'talab', '3-2': 'mandi', '5-1': 'school' }

interface Rect {
  x: number
  y: number
  w: number
  h: number
  k: string
}
const blocks: (Rect & { kind?: string })[] = []
const plots: Rect[] = []
for (let c = 0; c < xe.length - 1; c++) {
  for (let r = 0; r < ye.length - 1; r++) {
    const x = xe[c] + HW
    const y = ye[r] + HW
    const w = xe[c + 1] - xe[c] - HW * 2
    const h = ye[r + 1] - ye[r] - HW * 2
    const kind = SPECIAL[`${c}-${r}`]
    blocks.push({ x, y, w, h, k: `${c}-${r}`, kind })
    if (kind || r === 0 || r === ye.length - 2) continue
    const edgeCol = c === 0 || c === xe.length - 2
    const nx = edgeCol ? 1 : 2 + ((c + r) % 2)
    const ny = 2 + ((c * 3 + r) % 2)
    const pad = 5
    const gap = 3
    const pw = (w - pad * 2 - gap * (nx - 1)) / nx
    const ph = (h - pad * 2 - gap * (ny - 1)) / ny
    for (let i = 0; i < nx; i++) {
      for (let j = 0; j < ny; j++) {
        if ((c * 5 + r * 3 + i * 2 + j) % 7 === 0) continue // a courtyard
        plots.push({ x: x + pad + i * (pw + gap), y: y + pad + j * (ph + gap), w: pw, h: ph, k: `${c}-${r}-${i}-${j}` })
      }
    }
  }
}
const trees = [
  [338, 402], [352, 418], [336, 436], [356, 448], [376, 400], [396, 412], [388, 440], [372, 452], [400, 446], [344, 452],
]

export default function MapArt({ children, className, title }: { children?: ReactNode; className?: string; title?: string }) {
  return (
    <svg className={className} viewBox={`0 0 ${W} ${H}`} role={title ? 'img' : undefined} aria-label={title} aria-hidden={title ? undefined : true} focusable="false" preserveAspectRatio="xMidYMid slice">
      <rect width={W} height={H} fill="#fff" />
      {blocks.map((b) => (
        <rect key={b.k} x={b.x} y={b.y} width={b.w} height={b.h} rx="5" fill={b.kind === 'park' ? '#dde9d2' : b.kind === 'mandi' ? '#eef0e6' : '#e9edf2'} />
      ))}
      {plots.map((p) => (
        <rect key={p.k} x={p.x} y={p.y} width={p.w} height={p.h} rx="2" fill="#dde2ea" />
      ))}
      {/* park trees */}
      {trees.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={i % 3 === 0 ? 6 : 4.5} fill="#c4d9ae" />
      ))}
      {/* talab */}
      <path d="M72 505c0-14 12-22 26-21 13 1 24 9 24 22 0 14-12 22-26 22-13 0-24-9-24-23Z" fill="#d3e2f0" stroke="#b9cee3" strokeWidth="1.2" />
      {/* mandi sheds */}
      <g stroke="#c9cfb6" strokeWidth="1.2">
        {[150, 160, 170, 180, 190, 200].map((y) => (
          <line key={y} x1="250" x2="305" y1={y} y2={y} />
        ))}
      </g>
      {/* school */}
      <path d="M436 108V72h52v36h-14V88h-24v20Z" fill="#dde2ea" />
      {/* railway */}
      <g stroke="#9aa4b2">
        <line x1="-10" x2={W + 10} y1="22" y2="22" strokeWidth="1.2" />
        <line x1="-10" x2={W + 10} y1="22" y2="22" strokeWidth="7" strokeDasharray="1.4 6.6" />
      </g>
      {/* scale: 125 units = 500 m */}
      <path d="M60 581v5h125v-5" fill="none" stroke="#0d1117" strokeWidth="1.2" />
      {children}
    </svg>
  )
}
