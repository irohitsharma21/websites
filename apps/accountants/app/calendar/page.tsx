import { Shell } from '@/components/Shell'
import { CalendarView } from '@/components/CalendarView'
import { isoOf } from '@/lib/calendar'
import s from './calendar.module.css'

export const metadata = {
  title: 'Compliance calendar: GST, TDS, advance tax, ITR, audit and ROC due dates',
  description: 'The usual statutory due dates for the next twelve months, counted from today. Filter by taxpayer type and add the dates to your own calendar.',
  alternates: { canonical: '/calendar/' },
}

const BUILT = isoOf(new Date())

export default function Page() {
  return (
    <Shell current="calendar">
      <div className={s.wrap}>
        <header className={s.head}>
          <h1>Compliance calendar</h1>
          <p>The usual due dates for GST, TDS, advance tax, income tax returns, audit and company filings, for the twelve months from today. Choose who you are and it shows only what applies to you.</p>
        </header>
        <CalendarView asOn={BUILT} />
        <aside className={s.notes} aria-label="About these dates">
          <h2>About these dates</h2>
          <ul>
            <li>These are the usual statutory dates as generally understood on 25 December 2026. The government often extends a date by notification, sometimes on the last day; an extension is not shown here.</li>
            <li>Where a date falls on a Sunday or public holiday, the portals usually stay open and the date usually stands. Do not plan on a day’s grace.</li>
            <li>Whether an obligation applies to you depends on your turnover, registrations and the scheme you opted for. The “applies to” line is a short guide, not a ruling.</li>
            <li>Company-law dates assume a financial year ending 31 March and an AGM held on 30 September.</li>
            <li>“Add to calendar” makes a small .ics file in your browser. Nothing is uploaded; the file has a reminder three days before each date.</li>
          </ul>
        </aside>
      </div>
    </Shell>
  )
}
