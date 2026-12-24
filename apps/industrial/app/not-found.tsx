import type { Metadata } from 'next'
import Link from 'next/link'
import { ValveDrawing } from '@/components/ValveDrawing'
import s from './inner.module.css'

export const metadata: Metadata = { title: 'Page not found' }

export default function NotFound() {
  return (
    <div className={`wrap ${s.page}`}>
      <div className={`sheet ${s.emptyBox}`}>
        <div style={{ width: 72 }}>
          <ValveDrawing kind="swing-check" ends="flanged" variant="thumb" />
        </div>
        <h1 style={{ fontSize: 'clamp(2.2rem, 6vw, 3.4rem)' }}>404: this line is shut</h1>
        <p>
          The page you asked for is not in the catalogue. It may have been a model number typed slightly wrong: ours look
          like VG-150-CS.
        </p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          <Link href="/products/" className="btn btn-primary">
            Open the catalogue
          </Link>
          <Link href="/" className="btn">
            Home
          </Link>
        </div>
      </div>
    </div>
  )
}
