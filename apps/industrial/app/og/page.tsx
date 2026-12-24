import type { Metadata } from 'next'
import { Mark } from '@/components/Header'

export const metadata: Metadata = { title: 'Share image', robots: { index: false, follow: false } }

// 1200x630 share card. Screenshotted by scripts/og.mjs into public/og.jpg.
export default function Og() {
  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 100, width: 1200, height: 630, background: 'radial-gradient(80% 90% at 50% 50%, #2a3036 0%, #14171a 70%)', overflow: 'hidden', color: '#f1f3f4' }}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 96, textAlign: 'center', fontFamily: 'var(--cond)', fontWeight: 700, fontSize: 392, lineHeight: 0.8, letterSpacing: '-0.012em', color: '#ffa800', whiteSpace: 'nowrap' }}>VARPAL</div>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/valve-poster.webp" alt="" style={{ position: 'absolute', left: '50%', top: -150, height: 1010, width: 505, maxWidth: 'none', transform: 'translateX(-50%)' }} />
      <div style={{ position: 'absolute', left: 44, top: 36, display: 'flex', alignItems: 'center', gap: 12, fontFamily: 'var(--cond)', fontSize: 34, fontWeight: 500, letterSpacing: '0.04em', textTransform: 'uppercase', lineHeight: 1 }}>
        <span style={{ color: '#ffa800' }}>
          <Mark size={40} />
        </span>
        <span>
          Varpal <b style={{ fontWeight: 700 }}>Valves</b>
        </span>
      </div>
      <div style={{ position: 'absolute', left: 44, bottom: 36, fontFamily: 'var(--cond)', fontWeight: 600, fontSize: 60, lineHeight: 0.98, textShadow: '0 2px 24px #14171a' }}>
        Industrial valves,
        <br />
        DN 15 to DN 600.
      </div>
      <div style={{ position: 'absolute', right: 44, bottom: 40, fontSize: 28, color: '#c2c9cf', textAlign: 'right', lineHeight: 1.2, textShadow: '0 2px 24px #14171a' }}>
        Catalogue, compare, quote list.
        <br />
        Focal Point, Jalandhar
      </div>
    </div>
  )
}
