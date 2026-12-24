import { Booking } from '@/components/Booking'
import s from '../tool.module.css'

export const metadata = {
  title: 'Book a bay slot',
  description: 'Choose a day and a time when a bay is free, drive in or ask for pick-up, and send the request. A demo: nothing is sent.',
}

export default function BookPage() {
  return (
    <main id="main" className={s.page}>
      <header className={s.top}>
        <img className={s.art} src="/parts/strut.webp" width={640} height={640} alt="" />
        <h1 className={`display ${s.h1}`}>
          Book
          <br />a bay
        </h1>
        <p className={s.intro}>Pick a day and an hour when a bay is free. Drive in, or we collect the car from you.</p>
      </header>
      <div className={s.body}>
        <Booking />
      </div>
    </main>
  )
}
