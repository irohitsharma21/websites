// The few icons the site needs, drawn in one weight. No brand marks.
import type { SVGProps } from 'react'
const base = { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true } as const
export const IconChat = (p: SVGProps<SVGSVGElement>) => (<svg {...base} {...p}><path d="M4 5h16v11H9l-5 4z" /></svg>)
export const IconPhone = (p: SVGProps<SVGSVGElement>) => (<svg {...base} {...p}><path d="M6 3h4l1.5 5-2.2 1.6a12 12 0 0 0 5.1 5.1L16 12.5l5 1.5v4a2 2 0 0 1-2 2A16 16 0 0 1 4 5a2 2 0 0 1 2-2z" /></svg>)
export const IconMail = (p: SVGProps<SVGSVGElement>) => (<svg {...base} {...p}><path d="M3 6h18v12H3z" /><path d="m3 7 9 7 9-7" /></svg>)
export const IconOut = (p: SVGProps<SVGSVGElement>) => (<svg {...base} {...p}><path d="M8 16 18 6" /><path d="M9 6h9v9" /></svg>)
export const IconArrow = (p: SVGProps<SVGSVGElement>) => (<svg {...base} {...p}><path d="M4 12h15" /><path d="m13 6 6 6-6 6" /></svg>)
export const IconBack = (p: SVGProps<SVGSVGElement>) => (<svg {...base} {...p}><path d="M20 12H5" /><path d="m11 6-6 6 6 6" /></svg>)
export const IconDown = (p: SVGProps<SVGSVGElement>) => (<svg {...base} {...p}><path d="m6 9 6 6 6-6" /></svg>)
export const IconList = (p: SVGProps<SVGSVGElement>) => (<svg {...base} {...p}><path d="M4 6h16M4 12h16M4 18h16" /></svg>)
export const IconStreet = (p: SVGProps<SVGSVGElement>) => (<svg {...base} {...p}><path d="M3 20V9l4-3 4 3v11M11 20V5l5-2 5 2v15M2 20h20" /></svg>)
