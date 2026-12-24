import NetworkMap from '@/components/NetworkMap'
import { Mark } from '@/components/Header'
import s from './og.module.css'

export const metadata = { title: 'Share image', robots: { index: false, follow: false } }

export default function Og() {
  return (
    <div className={s.og}>
      <div className={s.left}>
        <div className={s.brand}>
          <Mark size={56} />
          <span>Uttarpath Group</span>
        </div>
        <p className={s.line}>Amritsar to Varanasi on one consignment note.</p>
        <p className={s.sub}>Road freight · Warehousing · Cold chain · Last mile</p>
      </div>
      <div className={s.map}>
        <NetworkMap variant="og" />
      </div>
    </div>
  )
}
