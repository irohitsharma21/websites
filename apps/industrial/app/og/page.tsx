import type { Metadata } from 'next'
import { ValveDrawing } from '@/components/ValveDrawing'
import { Mark } from '@/components/Header'

export const metadata: Metadata = { title: 'Share image', robots: { index: false, follow: false } }

// 1200x630 share card. Screenshotted by scripts/og.mjs into public/og.jpg.
export default function Og() {
  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 100,
        width: 1200,
        height: 630,
        background: '#dde1e4',
        display: 'grid',
        gridTemplateColumns: '1fr 430px',
        gap: 40,
        padding: 48,
        alignItems: 'stretch',
      }}
    >
      <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, fontFamily: 'var(--cond)', fontSize: 44, fontWeight: 500, letterSpacing: '0.04em', textTransform: 'uppercase', lineHeight: 1 }}>
          <span style={{ color: '#006d9c' }}>
            <Mark size={52} />
          </span>
          <span>
            Varpal <b style={{ fontWeight: 700 }}>Valves</b>
          </span>
        </div>
        <div>
          <div style={{ fontFamily: 'var(--cond)', fontWeight: 600, fontSize: 112, lineHeight: 0.92 }}>
            Industrial valves, <span style={{ color: '#00587f', display: 'block' }}>DN 15 to DN 600.</span>
          </div>
          <div style={{ marginTop: 22, fontSize: 30, color: '#33414e', lineHeight: 1.25 }}>
            Filter the catalogue, compare series, build a quote list. Jalandhar.
          </div>
        </div>
      </div>
      <div style={{ background: '#fff', border: '2px solid #14202b', display: 'grid', placeItems: 'center', padding: '12px 24px' }}>
        <ValveDrawing kind="gate" ends="flanged" />
      </div>
    </div>
  )
}
