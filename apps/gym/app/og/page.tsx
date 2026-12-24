import type { CSSProperties } from 'react'
import LoadStage from '@/components/LoadStage'

export const metadata = { title: 'Share image', robots: { index: false, follow: false } }

/** 1200 × 630 share image: the real first screen, photographed by the screenshot script. Covers the site chrome. */
export default function Og() {
  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 100, background: '#1F3BFF', overflow: 'hidden', ['--hh' as string]: '0px' } as CSSProperties}>
      <LoadStage
        intro={
          <>
            <p style={{ fontWeight: 880, fontStretch: '66%', textTransform: 'uppercase', fontSize: 44, lineHeight: 0.92 }}>Bhaar means load.</p>
            <p style={{ fontWeight: 600, fontSize: 20, marginTop: 4 }}>Strength gym · Phase 7, Mohali</p>
          </>
        }
        outro={null}
      />
    </div>
  )
}
