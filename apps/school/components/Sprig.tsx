// A sheesham (Indian rosewood) sprig, drawn for this site: a zig-zag leaf stalk with broad, alternate
// leaflets that end in a short drip tip. Purely decorative. `night` is the same branch after sunset,
// with the moon behind it, for the coaching centre.

const LEAFLET = 'M0 0C-17-3-21-24-7-31C-3-33-1-36 0-42C1-36 3-33 7-31C21-24 17-3 0 0Z'
const DAY = [
  ['#3c9a6b', '#338c5f'],
  ['#2a8259', '#237450'],
  ['#4fae7c', '#44a070'],
  ['#1f6b4a', '#1a5f41'],
]
const NIGHT = [
  ['#31469c', '#2a3d8c'],
  ['#26387f', '#213173'],
  ['#3c52ad', '#35499f'],
  ['#1d2c6b', '#192660'],
]

function Compound({
  x,
  y,
  rot,
  scale = 1,
  n = 5,
  tone = 0,
  gold = -1,
  night = false,
}: {
  x: number
  y: number
  rot: number
  scale?: number
  n?: number
  tone?: number
  gold?: number
  night?: boolean
}) {
  const nodes: { x: number; y: number }[] = []
  let px = 0
  let py = 10
  for (let i = 0; i < n; i++) {
    nodes.push({ x: px, y: py })
    px += i % 2 ? -6 : 6
    py += 21
  }
  const stalk = 'M0 -6 ' + nodes.map((p) => `L${p.x} ${p.y}`).join(' ')
  const pair = (night ? NIGHT : DAY)[tone % 4]
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${scale})`}>
      <path d={stalk} fill="none" stroke={night ? '#0b1338' : '#1f6b4a'} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      {nodes.map((p, i) => {
        const last = i === n - 1
        const angle = last ? 180 : i % 2 ? 248 : 112
        const size = last ? 1.12 : 0.92 + (i % 3) * 0.05
        const isGold = i === gold && !night
        return (
          <g key={i} transform={`translate(${p.x} ${p.y}) rotate(${angle}) scale(${size})`}>
            <path d={LEAFLET} fill={isGold ? '#ffc83d' : pair[i % 2]} />
            <path d="M0 -3V-33" stroke="#fff" strokeOpacity={isGold ? 0.55 : night ? 0.16 : 0.3} strokeWidth="1.4" strokeLinecap="round" />
          </g>
        )
      })}
    </g>
  )
}

export function Sprig({ className, night = false }: { className?: string; night?: boolean }) {
  const wood = night ? '#0b1338' : '#6b4a2e'
  return (
    <svg className={className} viewBox="0 0 360 250" overflow="visible" aria-hidden="true" focusable="false">
      {night ? <circle cx="150" cy="128" r="46" fill="#ffc83d" /> : null}
      {/* The twig runs on past the right edge so it always reaches the side of the window. */}
      <path d="M900 -8C700 2 470 6 362 14C300 18 252 28 200 52S100 92 44 86" fill="none" stroke={wood} strokeWidth="5" strokeLinecap="round" />
      <path d="M252 30C262 20 276 14 290 12" fill="none" stroke={wood} strokeWidth="3.4" strokeLinecap="round" />
      <Compound x={560} y={5} rot={6} scale={1.05} tone={2} night={night} />
      <Compound x={472} y={8} rot={-10} scale={0.96} n={4} tone={3} night={night} />
      <Compound x={392} y={12} rot={8} scale={1.08} tone={0} night={night} />
      <Compound x={318} y={20} rot={-8} scale={1.02} tone={1} night={night} />
      <Compound x={246} y={36} rot={10} scale={1.16} tone={0} gold={2} night={night} />
      <Compound x={178} y={64} rot={-4} scale={0.98} n={4} tone={2} night={night} />
      <Compound x={112} y={84} rot={14} scale={1.04} n={4} tone={3} night={night} />
      <Compound x={46} y={86} rot={52} scale={0.84} n={4} tone={1} night={night} />
    </svg>
  )
}

/** One loose leaflet, used small beside headings and in the footer. */
export function Leaflet({ className, fill = '#3c9a6b' }: { className?: string; fill?: string }) {
  return (
    <svg className={className} viewBox="-22 -44 44 46" aria-hidden="true" focusable="false">
      <path d={LEAFLET} fill={fill} />
      <path d="M0 -3V-33" stroke="#fff" strokeOpacity="0.4" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  )
}

/** The school mark: a leaflet on a navy tile. */
export function Mark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 40 40" aria-hidden="true" focusable="false">
      <rect width="40" height="40" rx="9" fill="#14235a" />
      <g transform="translate(20 33) scale(0.66)">
        <path d={LEAFLET} fill="#bfe3ff" />
        <path d="M0 -3V-33" stroke="#14235a" strokeOpacity="0.5" strokeWidth="1.8" strokeLinecap="round" />
      </g>
    </svg>
  )
}
