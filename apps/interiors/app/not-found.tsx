import Link from 'next/link'
import { Mark } from '@/components/Mark'
import s from './home.module.css'

export const metadata = { title: 'Page not found' }

export default function NotFound() {
  return (
    <main id="main" className={s.lost}>
      <Mark size={72} />
      <h1 className={s.closeH}>This room is not on the plan.</h1>
      <p className={s.sub}>The page you asked for does not exist, or it has moved. The room itself is where it always was.</p>
      <Link href="/" className={s.closeBtn}>Back to the room <span aria-hidden="true">→</span></Link>
    </main>
  )
}
