import Link from 'next/link'
import { AckButton } from './AckButton'
import s from './chrome.module.css'

/** The Bar Council of India notice: a footnote at the foot of the window, set on the page grid.
    Read once and it is gone; it never stands between the reader and the page. */
export function NoticeSlip() {
  return (
    <aside className={`${s.slip} noprint`} aria-label="Notice to the reader">
      <div className={s.slipIn}>
        <p className={s.slipHead}>Notice to the reader</p>
        <p className={s.slipText}>
          Under the rules of the Bar Council of India, advocates may not advertise or solicit work. This website gives
          information at your own request. Nothing on it is legal advice.
        </p>
        <p className={s.slipActions}>
          <AckButton className={s.slipBtn} />
          <Link href="/notice/" className={s.slipMore}>
            Read the notice
          </Link>
        </p>
      </div>
    </aside>
  )
}
