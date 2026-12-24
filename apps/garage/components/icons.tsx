// The few icons this site needs, drawn square and heavy to sit with the condensed type.
import type { SVGProps } from 'react'

const base = { width: 20, height: 20, viewBox: '0 0 20 20', fill: 'none', 'aria-hidden': true } as const

export function Plus(p: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} {...p}>
      <path d="M10 3v14M3 10h14" stroke="currentColor" strokeWidth="2.4" />
    </svg>
  )
}
export function Check(p: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} {...p}>
      <path d="M3.5 10.5l4.2 4L16.5 5" stroke="currentColor" strokeWidth="2.6" />
    </svg>
  )
}
export function Arrow(p: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} {...p}>
      <path d="M3 10h13M11 4.5l5.5 5.5-5.5 5.5" stroke="currentColor" strokeWidth="2.2" />
    </svg>
  )
}
export function Down(p: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} {...p}>
      <path d="M10 3v13M4.5 11l5.5 5.5 5.5-5.5" stroke="currentColor" strokeWidth="2.2" />
    </svg>
  )
}
/** The girari: an eight-tooth cog. */
export function Cog(p: SVGProps<SVGSVGElement>) {
  const teeth = Array.from({ length: 8 }, (_, i) => i * 45)
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden {...p}>
      {teeth.map((a) => (
        <rect key={a} x="9.6" y="0.6" width="4.8" height="6" fill="currentColor" transform={`rotate(${a} 12 12)`} />
      ))}
      <circle cx="12" cy="12" r="8.2" fill="currentColor" />
      <circle cx="12" cy="12" r="3.3" fill="var(--cog-hole, #c9cccb)" />
    </svg>
  )
}
