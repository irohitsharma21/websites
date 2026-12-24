// Hand-drawn icons for this site only: 24 px grid, 1.75 px round strokes.
import type { ReactNode } from 'react'

const base = {
  width: 24,
  height: 24,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.75,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
  focusable: false,
}

const PROBLEM: Record<string, ReactNode> = {
  fever: (
    <>
      <path d="M10 5a2 2 0 0 1 4 0v8.6a4 4 0 1 1-4 0z" />
      <path d="M12 9.5v6" />
      <circle cx="12" cy="17" r="1.1" fill="currentColor" stroke="none" />
      <path d="M17 6h2M17 9.5h1.5" />
    </>
  ),
  sugar: (
    <>
      <path d="M12 3.5c3 3.8 5.5 6.6 5.5 10a5.5 5.5 0 0 1-11 0c0-3.4 2.5-6.2 5.5-10z" />
      <path d="M9.4 14.2a2.7 2.7 0 0 0 2.4 2.5" />
    </>
  ),
  knee: (
    <>
      <path d="M8.2 4.6a2.1 2.1 0 0 1 2.9 2.6l5.7 5.7a2.1 2.1 0 1 1 2.2 3.5 2.1 2.1 0 1 1-3.5 2.2l-5.7-5.7A2.1 2.1 0 1 1 5 9.4a2.1 2.1 0 0 1 3.2-4.8z" transform="rotate(90 12 12)" />
    </>
  ),
  child: (
    <>
      <circle cx="12" cy="13" r="7" />
      <path d="M12 6c0-1.6 1.2-2.5 2.6-2.2" />
      <path d="M9.3 15.2c1.5 1.4 3.9 1.4 5.4 0" />
      <circle cx="9.4" cy="11.8" r=".9" fill="currentColor" stroke="none" />
      <circle cx="14.6" cy="11.8" r=".9" fill="currentColor" stroke="none" />
    </>
  ),
  skin: (
    <>
      <rect x="4" y="4" width="16" height="16" rx="5" />
      <circle cx="9.2" cy="10" r="1" fill="currentColor" stroke="none" />
      <circle cx="14.6" cy="9" r="1" fill="currentColor" stroke="none" />
      <circle cx="12.2" cy="14.6" r="1" fill="currentColor" stroke="none" />
      <circle cx="16" cy="13.8" r=".7" fill="currentColor" stroke="none" />
    </>
  ),
  tooth: (
    <path d="M8.2 4C6 4 4.6 5.7 4.6 8c0 2 .8 3.2 1.2 5.2.4 2.2.6 6.3 2 6.3 1.6 0 1.2-4.5 4.2-4.5s2.600 4.5 4.2 4.5c1.4 0 1.600-4.100 2-6.300.4-2 1.200-3.200 1.200-5.200 0-2.300-1.400-4-3.600-4-1.700 0-2.400 1-3.800 1s-2.100-1-3.800-1z" />
  ),
  women: (
    <>
      <circle cx="12" cy="9" r="5" />
      <path d="M12 14v7M9 18h6" />
    </>
  ),
  stomach: (
    <path d="M9 3.500v3.800c0 2.600-3.500 3.400-3.500 7.200A5.500 5.500 0 0 0 11 20c4.600 0 8-3 8-7.300 0-2.100-1.400-3.700-3.300-3.700-2 0-2.700 1.600-4.700 1.600" />
  ),
  physio: (
    <>
      <path d="M7 12h10" />
      <path d="M7 7.500v9M17 7.500v9M4 9.500v5M20 9.500v5" />
    </>
  ),
  checkup: (
    <>
      <rect x="5" y="5" width="14" height="15.500" rx="2.500" />
      <path d="M9 5V3.800h6V5" />
      <path d="M8.800 13.200l2.200 2.200 4.200-4.400" />
    </>
  ),
}

export function ProblemIcon({ id }: { id: string }) {
  return <svg {...base}>{PROBLEM[id] ?? PROBLEM.checkup}</svg>
}

export function Mark({ size = 36 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden focusable={false}>
      <rect width="40" height="40" rx="10" fill="#12355B" />
      <path d="M10 19a10 10 0 0 0 20 0" fill="none" stroke="#fff" strokeWidth="3.600" strokeLinecap="round" />
      <circle cx="20" cy="15" r="4.400" fill="#FF8669" />
    </svg>
  )
}

export const ArrowRight = () => (
  <svg {...base} width={20} height={20}>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
)
export const ArrowLeft = () => (
  <svg {...base} width={20} height={20}>
    <path d="M19 12H5M11 6l-6 6 6 6" />
  </svg>
)
export const Check = () => (
  <svg {...base} width={20} height={20} strokeWidth={2.4}>
    <path d="M5 12.500l4.500 4.500L19 7.500" />
  </svg>
)
export const Close = () => (
  <svg {...base}>
    <path d="M6 6l12 12M18 6L6 18" />
  </svg>
)
export const IconBook = () => (
  <svg {...base}>
    <rect x="4" y="5" width="16" height="15" rx="2.500" />
    <path d="M8 3.500v3M16 3.500v3M4 10h16M9 15l2 2 4-4" />
  </svg>
)
export const IconDoctors = () => (
  <svg {...base}>
    <circle cx="12" cy="8" r="3.600" />
    <path d="M5 20c.500-3.800 3.300-6 7-6s6.500 2.200 7 6" />
  </svg>
)
export const IconVisit = () => (
  <svg {...base}>
    <path d="M12 21s6.500-5.600 6.500-11A6.500 6.500 0 0 0 5.500 10c0 5.400 6.500 11 6.500 11z" />
    <circle cx="12" cy="10" r="2.300" />
  </svg>
)
export const IconAsk = () => (
  <svg {...base}>
    <path d="M5 6.500A2.500 2.500 0 0 1 7.500 4h9A2.500 2.500 0 0 1 19 6.500v7a2.500 2.500 0 0 1-2.500 2.500H11l-4.500 3.500V16A2.500 2.500 0 0 1 5 13.500z" />
    <path d="M9 9h6M9 12h3.500" />
  </svg>
)
export const IconAlert = () => (
  <svg {...base}>
    <path d="M12 4l9 15.500H3z" />
    <path d="M12 10v4.500" />
    <circle cx="12" cy="17" r=".6" fill="currentColor" />
  </svg>
)
