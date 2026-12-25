// The school's leaf: one sheesham leaflet with its drip tip, used small in the footer and in the mark.
const LEAFLET = 'M0 0C-17-3-21-24-7-31C-3-33-1-36 0-42C1-36 3-33 7-31C21-24 17-3 0 0Z'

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
