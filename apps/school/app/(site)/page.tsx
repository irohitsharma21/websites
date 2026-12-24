import Link from 'next/link'
import { formatINR } from '@rohit/kit/inr'
import { Sprig } from '@/components/Sprig'
import { Bus, Cloud, Hills, Kite, LooseLeaf, School, Tree } from '@/components/World'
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
    scene: 'The bell rings for assembly',
    q: 'What are the timings?',
    a: '7:40 am to 1:50 pm, Monday to Saturday.',
    more: 'Nursery to UKG: 8:00 am to 12:10 pm, five days a week.',
    href: '/timetable/',
    go: 'See your child’s timetable',
    art: 'bell',
  },
  {
    id: 'fees',
    time: '9:20',
    ampm: 'am',
    scene: 'Third period, heads down',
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
    scene: 'The admissions desk is open',
    q: 'How do we apply?',
    a: 'A two-page form and a 20-minute meeting.',
    more: `Forms close on ${school.formDeadline}. You get a phone call with the answer within 5 working days.`,
    href: '/admissions/',
    go: 'The six steps and documents',
    art: 'form',
  },
  {
    id: 'bus',
    time: '1:50',
    ampm: 'pm',
    scene: 'Buses leave by 2:00',
    q: 'Is there a bus?',
    a: `Yes. ${formatINR(zones[1].perTerm)} to ${formatINR(zones[3].perTerm)} a term.`,
    more: 'Three zones up to 12 km: Shastri Nagar and Garh Road out to Pallavpuram and Partapur.',
    href: '/fees/#bus',
    go: 'Check your area',
    art: 'bus',
  },
  {
    id: 'coaching',
    time: '5:55',
    ampm: 'pm',
    scene: 'Second session, under the lamps',
    q: 'Is there coaching?',
    a: 'Yes, on the campus, for Classes 6 to 10.',
    more: `${coaching.hours}. Maths, Science and English in batches of ${coaching.batch}, from ${formatINR(coachingPlans[1].mid)} a term.`,
    href: '/coaching/',
    go: 'About the coaching centre',
    art: 'lamp',
  },
]

const drifting = [
  { left: '18%', delay: '0s', dur: '11s', fill: '#3c9a6b', size: 22 },
  { left: '41%', delay: '3.5s', dur: '13s', fill: '#ffc83d', size: 18 },
  { left: '63%', delay: '6s', dur: '10s', fill: '#2a8259', size: 24 },
  { left: '84%', delay: '1.5s', dur: '12s', fill: '#4fae7c', size: 20 },
]

// The lawn: tufts and flowers placed by hand, [x, y, size].
const tufts = [
  [70, 80, 1.1],
  [250, 44, 0.9],
  [432, 86, 1],
  [556, 40, 1.2],
  [690, 78, 0.9],
  [828, 46, 1.1],
  [905, 88, 0.8],
  [1036, 58, 1.3],
  [1178, 84, 1],
  [1262, 38, 0.9],
  [1388, 70, 1.2],
]
const flowers = [
  [612, 62, 1],
  [744, 30, 0.8],
  [873, 66, 1.1],
  [968, 28, 0.8],
  [1104, 74, 1],
  [1216, 52, 0.9],
  [1330, 26, 1.1],
  [1414, 80, 0.8],
  [322, 70, 0.9],
  [152, 36, 1],
]

export default function Home() {
  return (
    <>
      <section className={s.poster} data-hero>
        <Depth className={s.scene}>
          <div className={`${s.layer} ${s.sun}`} />
          <div className={`${s.layer} ${s.clouds}`}>
            <Cloud className={`${s.cloud} ${s.c1}`} />
            <Cloud className={`${s.cloud} ${s.c2}`} />
            <Cloud className={`${s.cloud} ${s.c3}`} />
          </div>
          <div className={`${s.layer} ${s.hills}`}>
            <Hills className={s.fill} />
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
            <Kite className={s.kiteFly} />
          </div>
          <div className={`${s.layer} ${s.school}`}>
            <School className={s.popUp} />
          </div>
          <div className={`${s.layer} ${s.treeL}`}>
            <Tree className={s.grow} seed={11} />
          </div>
          <div className={`${s.layer} ${s.treeR}`}>
            <Tree className={s.grow2} seed={5} />
          </div>
          <div className={`${s.layer} ${s.branch}`}>
            <Sprig className={s.branchSway} />
          </div>
          <div className={`${s.layer} ${s.ground}`}>
            <div className={s.road} />
            <svg className={s.lawn} viewBox="0 0 1440 96" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">
              {tufts.map(([x, y, k], i) => (
                <path
                  key={i}
                  d="M0 0c-2-9-7-14-12-16c6 0 9 3 11 8c0-9 2-16 7-21c0 7-1 14-3 21c3-6 7-9 12-10c-6 4-9 10-11 18z"
                  fill={i % 2 ? '#57b77d' : '#237450'}
                  transform={`translate(${x} ${y}) scale(${k})`}
                />
              ))}
              {flowers.map(([x, y, k], i) => (
                <g key={i} transform={`translate(${x} ${y}) scale(${k})`}>
                  <path d="M0 0v14" stroke="#237450" strokeWidth="2.500" strokeLinecap="round" />
                  <circle r="6.500" fill={i % 2 ? '#fff' : '#ffd75e'} />
                  <circle r="2.600" fill={i % 2 ? '#ffc83d' : '#d9981a'} />
                </g>
              ))}
            </svg>
            <div className={s.busWrap}>
              <Bus className={s.bus} />
            </div>
          </div>
          {drifting.map((l) => (
            <LooseLeaf
              key={l.left}
              className={s.falling}
              fill={l.fill}
              style={{ left: l.left, width: l.size, animationDelay: l.delay, animationDuration: l.dur }}
            />
          ))}
        </Depth>

        <div className={s.info}>
          <p className={s.status}>
            <span className={s.dot} aria-hidden="true" />
            Admissions open for April 2027
          </p>
          <p className={s.infoLine}>
            Nursery to Class 9<span className={s.wide}>, in Shastri Nagar, Meerut</span>. Forms close on{' '}
            <span className="nb">{school.formDeadline}.</span>
          </p>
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
        <div className={s.eveningScene} aria-hidden="true">
          <Hills className={s.eveHills} night />
          <Tree className={s.eveTree} seed={3} night />
          <School className={s.eveSchool} night />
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
