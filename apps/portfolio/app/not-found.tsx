import type { Metadata } from 'next'
import Link from 'next/link'
import p from './page.module.css'

export const metadata: Metadata = { title: 'Frame not found' }

export default function NotFound() {
  return (
    <div className={`${p.page} ${p.lost}`}>
      <h1 className={p.title}>This frame was never exposed.</h1>
      <svg className={p.blank} viewBox="0 0 420 300" role="img" aria-label="An empty frame of film">
        <rect width="420" height="300" fill="#1c1c1b" />
        {Array.from({ length: 21 }, (_, i) => (
          <g key={i} fill="#0a0a0a">
            <rect x={8 + i * 20} y="8" width="10" height="9" />
            <rect x={8 + i * 20} y="283" width="10" height="9" />
          </g>
        ))}
        <rect x="30" y="32" width="360" height="220" fill="#2a2a28" />
        <text x="32" y="274" fill="#fff" fontSize="15" fontWeight="700" fontFamily="inherit">
          404
        </text>
        <text x="388" y="274" fill="#fff" fontSize="15" fontWeight="700" textAnchor="end" fontFamily="inherit">
          404A
        </text>
        <path d="M44 48 C 150 120, 260 190, 378 238 M374 46 C 280 110, 160 180, 46 240" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
      </svg>
      <p style={{ maxWidth: '32rem' }}>The page you asked for is not on the sheet. It may have been moved, or the link was mistyped.</p>
      <Link href="/" className="btn">
        Back to the sheet
      </Link>
    </div>
  )
}
