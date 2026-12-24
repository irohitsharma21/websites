import images from '@/content/images.json'
import { Mark } from '@/components/Mark'

export const metadata = { title: 'Share image', robots: { index: false, follow: false } }

const img = images as unknown as Record<string, { src: string; widths: number[] }>

export default function Og() {
  const p = img['room/default']
  const w = p.widths[p.widths.length - 1]
  return (
    <main style={{ position: 'fixed', inset: 0, zIndex: 50, width: 1200, height: 630, background: '#1d3a2c', color: '#1b211d', overflow: 'hidden' }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`${p.src}-${w}.webp`} alt="" style={{ position: 'absolute', inset: 0, width: 1200, height: 630, objectFit: 'cover', objectPosition: '50% 34%' }} />
      <div style={{ position: 'absolute', left: 40, right: 40, bottom: 34, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 40, padding: '22px 30px 24px', background: '#eef0e9', borderRadius: 4 }}>
        <p style={{ margin: 0, fontSize: 54, fontWeight: 500, lineHeight: 1, letterSpacing: '-0.04em' }}>Change the room before you build it.</p>
        <div style={{ flex: 'none', display: 'flex', alignItems: 'center', gap: 14, fontSize: 27, fontWeight: 600, lineHeight: 1.15, letterSpacing: '-0.015em' }}><Mark size={50} /><span>Studio Kamra<br /><span style={{ fontWeight: 500 }}>Interior design · Lucknow</span></span></div>
      </div>
    </main>
  )
}
