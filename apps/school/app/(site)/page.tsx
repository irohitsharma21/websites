import Link from 'next/link'
import { formatINR } from '@rohit/kit/inr'
import { Art, Bit, Bus, Stage } from '@/components/Scene'
import { Wind } from '@/components/Wind'
import { Depth, WhenSeen } from '@/components/Depth'
import { DayJourney, type Stop } from '@/components/DayJourney'
import { coaching, coachingPlans, feeGroups, school, zones } from '@/content/school'
import s from './home.module.css'

const lo = feeGroups[0].tuition
const hi = feeGroups[feeGroups.length - 1].tuition

const stops: Stop[] = [
  {
    id: 'timings',
    time: '7:40',
    ampm: 'am',
    q: 'What are the timings?',
    a: '7:40 am to 1:50 pm, Monday to Saturday.',
    more: 'The day starts when the bell rings for assembly. Nursery to UKG: 8:00 am to 12:10 pm, five days a week.',
    href: '/timetable/',
    go: 'See your child’s timetable',
    art: 'bell',
  },
  {
    id: 'fees',
    time: '9:20',
    ampm: 'am',
    q: 'What are the fees?',
    a: `${formatINR(lo)} to ${formatINR(hi)} a term.`,
    more: 'Three terms a year. Bus, sibling concession and coaching are worked out for you.',
    href: '/fees/',
    go: 'Estimate for your child',
    art: 'coins',
  },
  {
    id: 'apply',
    time: '11:00',
    ampm: 'am',
    q: 'How do we apply?',
    a: 'A two-page form and a 20-minute meeting.',
    more: `The admissions desk takes forms until ${school.formDeadline}. You get a phone call with the answer within 5 working days.`,
    href: '/admissions/',
    go: 'The six steps and documents',
    art: 'form',
  },
  {
    id: 'bus',
    time: '1:50',
    ampm: 'pm',
    q: 'Is there a bus?',
    a: `Yes. ${formatINR(zones[1].perTerm)} to ${formatINR(zones[3].perTerm)} a term.`,
    more: 'Buses leave by 2:00 pm. Three zones up to 12 km: Shastri Nagar and Garh Road out to Pallavpuram and Partapur.',
    href: '/fees/#bus',
    go: 'Check your area',
    art: 'bus',
  },
  {
    id: 'coaching',
    time: '5:55',
    ampm: 'pm',
    q: 'Is there coaching?',
    a: 'Yes, on the campus, for Classes 6 to 10.',
    more: `${coaching.hours}. Maths, Science and English in batches of ${coaching.batch}, from ${formatINR(coachingPlans[1].mid)} a term.`,
    href: '/coaching/',
    go: 'About the coaching centre',
    art: 'lamp',
  },
]

const drifting = [
  { left: '14%', delay: '0s', dur: '12s', leaf: 0, size: 24 },
  { left: '37%', delay: '4.5s', dur: '14s', leaf: 1, size: 20 },
  { left: '66%', delay: '7.5s', dur: '11s', leaf: 2, size: 26 },
  { left: '86%', delay: '2s', dur: '13s', leaf: 1, size: 22 },
]

export default function Home() {
  return (
    <>
      <section className={s.poster} data-hero>
        <Depth className={s.scene}>
          <div className={`${s.layer} ${s.clouds}`} aria-hidden="true">
            <Bit name="bits/cloud1" sizes="(min-width: 700px) 30vw, 60vw" className={`${s.cloud} ${s.c1}`} priority />
            <Bit name="bits/cloud2" sizes="(min-width: 700px) 20vw, 44vw" className={`${s.cloud} ${s.c2}`} priority />
            <Bit name="bits/cloud2" sizes="(min-width: 700px) 20vw, 44vw" className={`${s.cloud} ${s.c3}`} priority />
          </div>
          <div className={`${s.layer} ${s.back}`}>
            <Stage>
              <Art name="hero/back" priority />
            </Stage>
          </div>
          <h1 className={`${s.layer} ${s.title}`}>
            <span className={s.word}>
              <span className={s.w1}>Sheesham</span>
            </span>
            <span className={s.word}>
              <span className={s.w2}>Grove</span>
            </span>
            <span className="vh"> School, Meerut</span>
          </h1>
          <div className={`${s.layer} ${s.kite}`}>
            <Bit name="bits/kite" sizes="100px" className={s.kiteFly} priority />
          </div>
          <div className={`${s.layer} ${s.mid}`}>
            <Stage>
              <Art name="hero/mid" priority />
              <Bus className={s.arrive} />
            </Stage>
          </div>
          <div className={`${s.layer} ${s.trees}`}>
            <Stage>
              <Art name="hero/trees" priority />
              <Wind />
            </Stage>
          </div>
          <div className={s.light} aria-hidden="true" />
          {drifting.map((l) => (
            <div key={l.left} className={s.falling} style={{ left: l.left, width: l.size, animationDelay: l.delay, animationDuration: l.dur }}>
              <Bit name={`bits/leaf${l.leaf}`} sizes="26px" className={s.leafSpin} />
            </div>
          ))}
          <div className={`${s.layer} ${s.near}`}>
            <Stage>
              <Art name="hero/near" sizes={{ l: '60vw', p: '1px' }} />
            </Stage>
          </div>
        </Depth>

        <div className={s.info}>
          <div>
          <p className={s.status}>
            <span className={s.dot} aria-hidden="true" />
            Admissions open for April 2027
          </p>
          <p className={s.infoLine}>
            Nursery to Class 9<span className={s.wide}>, in Shastri Nagar, Meerut</span>. Forms close on{' '}
            <span className="nb">{school.formDeadline}.</span>
          </p>
          </div>
          <div className={s.actions}>
            <Link href="/admissions/#visit" className="btn btnRed">
              Book a campus visit
            </Link>
            <a href="#day" className={`go ${s.down}`}>
              Walk through a school day
            </a>
          </div>
        </div>
      </section>

      <DayJourney stops={stops} />

      <WhenSeen className={s.evening}>
        <div className={s.eveStars} aria-hidden="true" />
        <div className={s.eveMoon} aria-hidden="true" />
        <div className={s.eveningScene} aria-hidden="true">
          <Stage className={s.eveOff}>
            <Art name="night/off" />
          </Stage>
          <Stage className={s.eveOn}>
            <Art name="night/on" />
          </Stage>
        </div>
        <div className={`wrap ${s.eveningIn}`}>
          <h2>Come and see a working morning.</h2>
          <p>
            Any working day between 9:00 am and 12:30 pm, while classes are on. Ask for the admissions desk at the gate.
          </p>
          <dl className={s.facts}>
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
          <div className={s.eveActions}>
            <Link href="/admissions/#visit" className="btn btnRed">
              Book a campus visit
            </Link>
            <Link href="/admissions/" className={`go ${s.eveGo}`}>
              Admission steps and dates
            </Link>
          </div>
        </div>
      </WhenSeen>
    </>
  )
}
