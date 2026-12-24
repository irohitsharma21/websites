import type { Metadata } from 'next'
import { Canopy } from '@/components/Canopy'
import { Parat } from '@/components/Parat'

export const metadata: Metadata = { title: 'Share image', robots: { index: false, follow: false } }

export default function Og() {
  return (
    <main style={{ position: 'relative', width: 1200, height: 630, overflow: 'hidden', background: '#FFC72C', color: '#3B1206' }}>
      <div className="trim" style={{ position: 'relative', zIndex: 2, height: 33, backgroundSize: '66px 33px' }} />
      <div style={{ position: 'absolute', inset: '33px 0 0 0', zoom: 1.02 }}>
        <Canopy fn="haldi" still />
      </div>
      <div style={{ position: 'absolute', right: -92, top: 118, width: 610, zIndex: 2 }}>
        <Parat />
      </div>
      <div style={{ position: 'absolute', left: 64, bottom: 58, zIndex: 3 }}>
        <p style={{ fontFamily: 'var(--font-display)', fontSize: 148, lineHeight: 0.92, letterSpacing: '-.025em' }}>
          Chaar
          <br />
          Rasmein
        </p>
        <p style={{ marginTop: 26, fontSize: 40, fontWeight: 600 }}>Weddings &amp; events · Jaipur</p>
      </div>
    </main>
  )
}
