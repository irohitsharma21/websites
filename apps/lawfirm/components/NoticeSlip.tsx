import Link from 'next/link'
import { AckButton } from './AckButton'
import s from './chrome.module.css'

/** The Bar Council of India notice: a footnote at the foot of the window, read once and gone.
    It never stands between the reader and the page. */
export function NoticeSlip() {
  return (
    <aside className={`${s.slip} noprint`} aria-label="Notice to the reader">
      <div className={s.slipIn}>
        <p className={s.slipHead}>Notice to the reader</p>
        <p className={s.slipText}>
          <span className={s.slipLong}>
            Under the rules of the Bar Council of India, advocates may not advertise or solicit work. This website gives
            information at your own request. Nothing on it is legal advice.{' '}
          </span>
          <span className={s.slipShort}>Advocates may not advertise. This site informs; it is not legal advice. </span>
          <Link href="/notice/" prefetch={false}>
            Read the notice
          </Link>
        </p>
        <AckButton className={s.slipBtn} />
      </div>
    </aside>
  )
}
