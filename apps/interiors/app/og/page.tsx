import images from '@/content/images.json'
import { Mark } from '@/components/Mark'

export const metadata = { title: 'Share image', robots: { index: false, follow: false } }

const img = images as unknown as Record<string, { src: string; widths: number[] }>

export default function Og() {
  const p = img['room/qaiserbagh']
  const w = p.widths[p.widths.length - 1]
  return (
    <main style={{ position: 'fixed', inset: 0, zIndex: 50, width: 1200, height: 630, display: 'grid', gridTemplateColumns: '470px 730px', background: '#d5d8cf', color: '#1b211d', overflow: 'hidden' }}>
      <div style={{ padding: '54px 30px 50px 56px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 38, fontWeight: 600, letterSpacing: '-0.02em' }}><Mark size={46} />Studio Kamra</div>
        <div>
          <p style={{ margin: 0, fontSize: 70, fontWeight: 500, lineHeight: 0.98, letterSpacing: '-0.04em' }}>Change the room before you build it.</p>
          <p style={{ margin: '24px 0 0', fontSize: 30, fontWeight: 500 }}>Interior design · Lucknow</p>
        </div>
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`${p.src}-${w}.webp`} alt="" style={{ width: 730, height: 630, objectFit: 'cover', objectPosition: '50% 60%' }} />
    </main>
  )
}
