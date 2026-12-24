import type { Metadata } from 'next'
import { QuoteView } from '@/components/QuoteView'
import s from '../inner.module.css'

export const metadata: Metadata = {
  title: 'Quote request list',
  description: 'Your Varpal Valves RFQ list: sizes, ends, quantities and notes, sent with your company details. A demo: nothing is sent.',
  alternates: { canonical: '/quote/' },
}

export default function QuotePage() {
  return (
    <div className={`wrap ${s.page}`}>
      <header className={s.top}>
        <h1>Quote request list</h1>
        <p>Check each line, add your company details and send one request for the whole list.</p>
      </header>
      <QuoteView />
    </div>
  )
}
