import { Sprig } from '@/components/Sprig'
import { Bus, Cloud, Hills, Kite, School, Tree } from '@/components/World'
import s from './og.module.css'

export const metadata = { title: 'Share image', robots: { index: false, follow: false } }

export default function Og() {
  return (
    <main className={s.og}>
      <div className={s.sun} />
      <Cloud className={s.cloud} />
      <Hills className={s.hills} />
      <h1>
        Sheesham
        <br />
        Grove
      </h1>
      <p className={s.line}>School · Nursery to Class 10 · Shastri Nagar, Meerut</p>
      <Kite className={s.kite} />
      <School className={s.school} />
      <Tree className={s.tree} seed={5} />
      <Sprig className={s.sprig} />
      <div className={s.ground}>
        <div className={s.road} />
        <Bus className={s.bus} />
      </div>
      <p className={s.tag}>Admissions open for April 2027</p>
    </main>
  )
}
