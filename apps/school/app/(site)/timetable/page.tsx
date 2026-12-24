import { Timetable } from '@/components/Timetable'
import { Calendar } from '@/components/Calendar'
import { PageHead } from '@/components/PageHead'

export const metadata = {
  title: 'Timetable and school calendar 2027–28',
  description:
    'The period-by-period timetable for every class at Sheesham Grove School, by day, with the evening coaching sessions, and the school calendar for 2027–28.',
}

export default function TimetablePage() {
  return (
    <>
      <PageHead title="What your child is doing, hour by hour.">
        Choose a class and a day. The calendar for the whole session is further down this page.
      </PageHead>
      <section className="section">
        <div className="wrap">
          <h2 className="vh">Class timetable</h2>
          <Timetable />
        </div>
      </section>
      <section className="section soft" id="calendar">
        <div className="wrap">
          <h2>
            School calendar, <span className="nb">2027–28</span>
          </h2>
          <p className="lede">Holidays, tests, parent meetings and the days worth keeping free. The diary given at orientation carries the same dates.</p>
          <div style={{ marginTop: 24 }}>
            <Calendar />
          </div>
        </div>
      </section>
    </>
  )
}
