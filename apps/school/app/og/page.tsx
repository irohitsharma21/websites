import { Sprig, Mark } from '@/components/Sprig'
import s from './og.module.css'

export const metadata = { title: 'Share image', robots: { index: false, follow: false } }

export default function Og() {
  return (
    <main className={s.og}>
      <Sprig className={s.sprig} />
      <Mark className={s.mark} />
      <h1>
        Sheesham
        <br />
        Grove
        <br />
        School
      </h1>
      <p className={s.line}>Nursery to Class 10 · Shastri Nagar, Meerut</p>
      <p className={s.tag}>Admissions open for 2027–28</p>
    </main>
  )
}
