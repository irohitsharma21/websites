import { Art, Bit, Bus, Stage } from '@/components/Scene'
import s from './og.module.css'

export const metadata = { title: 'Share image', robots: { index: false, follow: false } }

const z = { l: '1300px', p: '1300px' }

export default function Og() {
  return (
    <main className={s.og}>
      <Bit name="bits/cloud1" sizes="420px" className={s.cloud} priority />
      <Stage>
        <Art name="hero/back" sizes={z} priority />
      </Stage>
      <h1>
        Sheesham
        <br />
        Grove
      </h1>
      <Bit name="bits/kite" sizes="90px" className={s.kite} priority />
      <Stage>
        <Art name="hero/mid" sizes={z} priority />
        <Bus turning={false} />
      </Stage>
      <Stage>
        <Art name="hero/trees" sizes={z} priority />
      </Stage>
      <p className={s.tag}>
        School in Meerut <span>Admissions open for April 2027</span>
      </p>
    </main>
  )
}
