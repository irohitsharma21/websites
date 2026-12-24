import Link from 'next/link'
import { formatINR } from '@rohit/kit/inr'
import { Sprig, Leaflet } from '@/components/Sprig'
import { dayIcons } from '@/components/DayIcons'
import { calendar, coaching, coachingPlans, feeGroups, school, steps, zones } from '@/content/school'
import s from './home.module.css'

const lo = feeGroups[0].tuition
const hi = feeGroups[feeGroups.length - 1].tuition
const busLo = zones[1].perTerm
const busHi = zones[zones.length - 1].perTerm

const answers = [
  {
    q: 'What are the fees?',
    a: `${formatINR(lo)} to ${formatINR(hi)} a term, by class. Three terms a year.`,
    href: '/fees/',
    go: 'Estimate for your child',
  },
  {
    q: 'What are the timings?',
    a: '7:40 am to 1:50 pm, Monday to Saturday. Nursery to UKG: 8:00 am to 12:10 pm, five days.',
    href: '/timetable/',
    go: 'See a class timetable',
  },
  {
    q: 'Is there a bus?',
    a: `Yes, in three zones up to 12 km. ${formatINR(busLo)} to ${formatINR(busHi)} a term.`,
    href: '/fees/#bus',
    go: 'Check your area',
  },
  {
    q: 'How do we apply?',
    a: 'A two-page form, a 20-minute meeting, and an answer within 5 working days.',
    href: '/admissions/',
    go: 'The six steps and documents',
  },
  {
    q: 'Is there coaching?',
    a: 'Yes, on the campus, for Classes 6 to 10. 4:30 to 7:00 pm.',
    href: '/coaching/',
    go: 'About the coaching centre',
  },
]

const day = [
  { icon: 'bell', t: '7:40 am', what: 'Assembly', body: 'Twenty minutes in the yard under the sheesham trees: prayer, the news read by a child, the day’s notices.' },
  { icon: 'book', t: '8:00 am', what: 'Lessons', body: 'Three periods, a short break, two more. Maths and languages sit in the morning while heads are fresh.' },
  { icon: 'tiffin', t: '11:35 am', what: 'Lunch', body: 'Tiffin from home, eaten in the classroom with the class teacher. Nursery to UKG go home at 12:10 pm.' },
  { icon: 'ball', t: '12:05 pm', what: 'Games, labs, library', body: 'The afternoon is for hands and legs: games, science lab, computers, art, reading.' },
  { icon: 'bus', t: '1:50 pm', what: 'Home', body: 'Buses leave by 2:00 pm. Children who walk are handed over at the gate to the person named on the card.' },
  { icon: 'lamp', t: '4:30 pm', what: 'Coaching centre', body: 'For Classes 6 to 10 who want it: two one-hour sessions in the same classrooms, done by 7:00 pm.' },
]

const stageNotes: Record<string, string> = {
  pre: 'Play, phonics and numbers. No bags, no homework, no Saturday school.',
  pri: 'Reading and arithmetic every day; EVS through the school garden; a first computer period in Class 1.',
  mid: 'Subject teachers, Sanskrit as the third language, a double lab period every week.',
  sec: 'Physics, Chemistry and Biology taught separately, with a weekly test on Saturdays.',
}

const upcoming = calendar.filter((e) => e.kind !== 'term').slice(0, 4)

export default function Home() {
  const two = coachingPlans[1]
  return (
    <>
      <section className={s.hero}>
        <div className={`wrap ${s.heroGrid}`}>
          <div className={s.heroText}>
            <Sprig className={s.sprigSmall} />
            <p className={s.status}>
              <span className={s.dot} aria-hidden="true" />
              Forms are being accepted until {school.formDeadline}
            </p>
            <h1>Admissions are open for April 2027, Nursery to Class 9.</h1>
            <p className={s.intro}>
              Sheesham Grove is a day school in Shastri Nagar, Meerut, with an evening coaching centre on the same campus.
              Here is what parents ask us first, answered.
            </p>
            <div className={s.actions}>
              <Link href="/admissions/#visit" className="btn btnRed">
                Book a campus visit
              </Link>
              <Link href="/admissions/" className="go">
                Admission dates
              </Link>
            </div>
          </div>

          <div className={s.sheetWrap}>
            <Sprig className={s.sprigBig} />
            <div className={s.sheet}>
              <h2 className={s.sheetTitle}>What parents ask first</h2>
              <dl className={s.answers}>
                {answers.map((x) => (
                  <div key={x.q} className={s.answer}>
                    <dt>{x.q}</dt>
                    <dd>
                      <span className={s.a}>{x.a}</span>
                      <Link href={x.href} className={`go ${s.aLink}`}>
                        {x.go}
                      </Link>
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <h2>A school day, bell to bell</h2>
          <p className="lede">The same six things happen every weekday, at the same times. Children settle faster when the day is predictable.</p>
          <ol className={s.day}>
            {day.map((d) => (
              <li key={d.t} className={s.dayItem}>
                <span className={s.dayIcon}>{dayIcons[d.icon]}</span>
                <div>
                  <p className={s.dayTime}>{d.t}</p>
                  <h3>{d.what}</h3>
                  <p className={s.dayBody}>{d.body}</p>
                </div>
              </li>
            ))}
          </ol>
          <p className={s.after}>
            <Link href="/timetable/" className="go">
              Period-by-period timetable for every class
            </Link>
          </p>
        </div>
      </section>

      <section className="section soft">
        <div className="wrap">
          <h2>Four stages on one campus</h2>
          <p className="lede">A child can join at three and leave after Class 10 without changing gates, buses or friends.</p>
          <div className={s.stages}>
            <div className={s.stageHead} aria-hidden="true">
              <span>Stage</span>
              <span>Class size</span>
              <span>What it is like</span>
              <span className={s.num}>
                Tuition a term
              </span>
            </div>
            {feeGroups.map((g) => (
              <div key={g.id} className={s.stage}>
                <h3>{g.label}</h3>
                <p className={s.stageSize}>
                  {g.size}
                </p>
                <p className={s.stageNote}>
                  {stageNotes[g.id]}
                </p>
                <p className={`${s.stageFee} ${s.num}`}>
                  {formatINR(g.tuition)}
                  <span className={s.per}> a term</span>
                </p>
              </div>
            ))}
          </div>
          <p className={s.after}>
            <Link href="/fees/" className="go">
              Add the bus, sibling concession and coaching in the fee estimator
            </Link>
          </p>
        </div>
      </section>

      <section className="section">
        <div className={`wrap ${s.split}`}>
          <div>
            <h2>From first visit to first day</h2>
            <p className="lede">
              Six steps, each with a date. Nothing is decided by a single test, and every family gets a phone call with the
              answer.
            </p>
            <p className={s.after}>
              <Link href="/admissions/" className="btn">
                Steps, seats and documents
              </Link>
            </p>
          </div>
          <ol className={s.dates}>
            {steps.map((st) => (
              <li key={st.title}>
                <span className={s.dateWhen}>{st.when}</span>
                <span className={s.dateWhat}>{st.title}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className={s.coaching}>
        <div className={`wrap ${s.coachGrid}`}>
          <div>
            <p className={s.coachName}>
              <Leaflet className={s.coachLeaf} fill="#ffc83d" />
              {school.coaching}
            </p>
            <h2>At 4:30 the same classrooms open again, for Classes 6 to 10.</h2>
            <p className={s.coachBody}>
              Maths, Science and English in batches of {coaching.batch}, taught by the school’s own subject teachers. Open
              to students of other schools too. Nobody has to cross the city at dusk for tuition.
            </p>
            <p className={s.after}>
              <Link href="/coaching/" className={`btn ${s.coachBtn}`}>
                Batches and evening timings
              </Link>
            </p>
          </div>
          <dl className={s.coachFacts}>
            <div>
              <dt>When</dt>
              <dd>{coaching.hours}</dd>
            </div>
            <div>
              <dt>Batch</dt>
              <dd>{coaching.batch} students at most</dd>
            </div>
            <div>
              <dt>Maths and Science, a term</dt>
              <dd>
                {formatINR(two.mid)} for Classes 6 to 8 · {formatINR(two.sec)} for Classes 9 and 10
              </dd>
            </div>
            <div>
              <dt>Every Saturday</dt>
              <dd>A 45-minute test, marked and discussed the same evening</dd>
            </div>
          </dl>
        </div>
      </section>

      <section className="section">
        <div className={`wrap ${s.split}`}>
          <div>
            <h2>Next on the calendar</h2>
            <ul className={s.next}>
              {upcoming.map((e) => (
                <li key={e.sort}>
                  <span className={s.dateWhen}>{e.date}</span>
                  <span className={s.dateWhat}>{e.title}</span>
                </li>
              ))}
            </ul>
            <p className={s.after}>
              <Link href="/timetable/#calendar" className="go">
                The full 2027–28 calendar
              </Link>
            </p>
          </div>
          <div className={s.visit}>
            <h2>Come and see a working morning</h2>
            <p className="lede">
              The best time is between 9:00 am and 12:30 pm, when classes are on. Ask for the admissions desk at the gate.
            </p>
            <dl className={s.visitFacts}>
              <div>
                <dt>Address</dt>
                <dd>{school.address}</dd>
              </div>
              <div>
                <dt>Office</dt>
                <dd>{school.office}</dd>
              </div>
              <div>
                <dt>Phone</dt>
                <dd>{school.phone}</dd>
              </div>
            </dl>
            <p className={s.after}>
              <Link href="/admissions/#visit" className="btn btnRed">
                Book a campus visit
              </Link>
            </p>
          </div>
        </div>
      </section>
    </>
  )
}
