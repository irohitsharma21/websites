import type { Metadata } from 'next'
import { BookingForm } from '@/components/BookingForm'
import { Plate } from '@/components/Plate'
import { brand } from '@/content/site'
import s from './page.module.css'

export const metadata: Metadata = {
  title: 'Book a table',
  description: 'Choose a date, a time and where you would like to sit at Saleeqa, Sunder Nagar Market, New Delhi. A demo booking form on a concept website.',
  alternates: { canonical: '/book/' },
}

export default function Book() {
  return (
    <div className={s.wrap}>
    <div className={s.page}>
      <header className={s.head}>
        <Plate frame="arrival" alt="A brass cover waiting on a thali" className={s.plate} />
        <h1>Book<br />a table</h1>
        <p>Dinner Tuesday to Sunday from <span>7:00 pm</span>, lunch on Saturday and Sunday from <span>12:30 pm</span>. All times are India time. <span className={s.ring}>Prefer to ring? <span className="tnum">{brand.phone},</span> <span>11 am to 10 pm.</span></span></p>
      </header>
      <BookingForm />
    </div>
    </div>
  )
}
