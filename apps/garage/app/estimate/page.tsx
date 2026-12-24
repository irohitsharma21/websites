import { EstimateBuilder } from '@/components/EstimateBuilder'
import s from '../tool.module.css'

export const metadata = {
  title: 'Build an estimate',
  description: 'Pick your car size and the jobs you need. See parts, labour and GST line by line, the time in the bay, and add pick-up and drop.',
}

export default function EstimatePage() {
  return (
    <main id="main" className={s.page}>
      <header className={s.top}>
        <img className={s.art} src="/parts/caliper-l.webp" width={1000} height={1000} alt="" />
        <h1 className={`display ${s.h1}`}>
          Your
          <br />
          estimate
        </h1>
        <p className={s.intro}>Choose the car, tick the jobs. Parts, labour and GST are listed separately, the way they will be on the bill.</p>
      </header>
      <div className={s.body}>
        <EstimateBuilder />
      </div>
    </main>
  )
}
