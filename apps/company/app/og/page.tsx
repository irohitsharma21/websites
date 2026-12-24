import { NightStill } from '@/components/Bits'
import { Mark } from '@/components/Header'
import s from './og.module.css'

export const metadata = { title: 'Share image', robots: { index: false, follow: false } }

export default function Og() {
  return (
    <div className={s.og}>
      <svg className={s.word} viewBox="0 0 1000 124" preserveAspectRatio="none" aria-hidden="true">
        <text x="0" y="122" fontSize="172" textLength="1000" lengthAdjust="spacingAndGlyphs">
          UTTARPATH
        </text>
      </svg>
      <NightStill className={s.map} />
      <div className={s.left}>
        <div className={s.brand}>
          <Mark size={48} />
          <span>Uttarpath Group</span>
        </div>
        <p className={s.line}>Amritsar to Varanasi on one consignment note.</p>
        <p className={s.sub}>Road freight · Warehousing · Cold chain · Last mile</p>
      </div>
    </div>
  )
}
