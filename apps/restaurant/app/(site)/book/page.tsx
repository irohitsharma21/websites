import type { Metadata } from 'next'
import { BookingForm } from '@/components/BookingForm'
import { brand } from '@/content/site'
import s from './page.module.css'

export const metadata: Metadata = {
  title: 'Book a table',
  description: 'Choose a date, a time and where you would like to sit at Saleeqa, Sunder Nagar Market, New Delhi. A demo booking form on a concept website.',
  alternates: { canonical: '/book/' },
}

export default function Book() {
  return (
    <div className={s.page}>
      <header className={s.head}>
        <h1>Book a table</h1>
        <p>Dinner Tuesday to Sunday from 7:00 pm, lunch on Saturday and Sunday from 12:30 pm. All times are India time. Prefer to ring? <span className="tnum">{brand.phone}</span>, 11 am to 10 pm.</p>
      </header>
      <BookingForm />
    </div>
  )
}
