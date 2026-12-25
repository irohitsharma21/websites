import Link from 'next/link'
import { formatINR } from '@rohit/kit/inr'
import { Leaflet } from '@/components/Sprig'
import { Bit, HeadScene } from '@/components/Scene'
import { coaching, coachingOutside, coachingPlans, school } from '@/content/school'
import s from './coaching.module.css'

export const metadata = {
  title: 'Sheesham Grove Coaching Centre: evening classes for Classes 6 to 10',
  description:
    'Evening coaching in Maths, Science and English for Classes 6 to 10 on the Sheesham Grove campus in Shastri Nagar, Meerut: timings, batches of 18 and fees per term.',
}

const two = coachingPlans[1]
const three = coachingPlans[2]

export default function Coaching() {
  return (
    <>
      <div className={s.head}>
        <div className={s.stars} aria-hidden="true" />
        <div className={`wrap ${s.headIn}`}>
          <p className={s.name}>
            <Leaflet className={s.leaf} fill="#ffc83d" />
            {school.coaching}
          </p>
          <h1>Evening classes for Classes 6 to 10, in the school’s own rooms.</h1>
          <p className={s.lede}>
            {coaching.hours}. Maths, Science and English in batches of {coaching.batch}. Students of other schools are
            welcome; about a third of every batch comes from outside.
          </p>
        </div>
        <HeadScene name="head/night" className={s.scene} />
      </div>

      <section className="section">
        <div className={`wrap ${s.cols}`}>
          <div>
            <h2>How an evening runs</h2>
            <p className="lede">
              Two subjects an evening, an hour each. The Saturday session is a 45-minute test and then the paper is gone
              through question by question.
            </p>
            <div className="side">
              <Bit name="cards/lamp" sizes="(min-width: 900px) 40vw, 100vw" />
            </div>
          </div>
          <ol className={s.evening}>
            {coaching.evening.map((x) => (
              <li key={x.t}>
                <span className={s.t}>{x.t}</span>
                <div>
                  <h3>{x.what}</h3>
                  <p>{x.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section soft">
        <div className={`wrap ${s.cols}`}>
          <div>
            <h2>Fees for a term</h2>
            <p className="lede">
              Three terms a year, the same as the school. Day-school students pay less because the rooms and buses are
              already theirs.
            </p>
            <p className="lede">
              <Link href="/fees/" className="go">
                Add coaching to a full fee estimate
              </Link>
            </p>
          </div>
          <div className={s.tableWrap}>
            <table className={s.fees}>
              <thead>
                <tr>
                  <th scope="col">Batch</th>
                  <th scope="col">Day-school student</th>
                  <th scope="col">From another school</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th scope="row">
                    Classes 6 to 8<span>Maths and Science</span>
                  </th>
                  <td>{formatINR(two.mid)}</td>
                  <td>{formatINR(coachingOutside.two.mid)}</td>
                </tr>
                <tr>
                  <th scope="row">
                    Classes 6 to 8<span>Maths, Science and English</span>
                  </th>
                  <td>{formatINR(three.mid)}</td>
                  <td>{formatINR(coachingOutside.three.mid)}</td>
                </tr>
                <tr>
                  <th scope="row">
                    Classes 9 and 10<span>Maths and Science</span>
                  </th>
                  <td>{formatINR(two.sec)}</td>
                  <td>{formatINR(coachingOutside.two.sec)}</td>
                </tr>
                <tr>
                  <th scope="row">
                    Classes 9 and 10<span>Maths, Science and English</span>
                  </th>
                  <td>{formatINR(three.sec)}</td>
                  <td>{formatINR(coachingOutside.three.sec)}</td>
                </tr>
              </tbody>
            </table>
            <p className={s.note}>The first week is free for any new student. If it does not suit, nothing is owed.</p>
          </div>
        </div>
      </section>

      <section className="section">
        <div className={`wrap ${s.cols}`}>
          <div>
            <h2>What parents ask about coaching</h2>
            <div className="side sideNight">
              <Bit name="yard/l-night" sizes="(min-width: 900px) 38vw, 100vw" />
            </div>
          </div>
          <dl className={s.qa}>
            <div>
              <dt>Who teaches?</dt>
              <dd>The school’s own Maths, Science and English teachers for Classes 6 to 10. No visiting faculty, no changing faces mid-year.</dd>
            </div>
            <div>
              <dt>Is it the school syllabus again?</dt>
              <dd>It follows the same textbooks about a week behind the classroom, so the evening is practice on what was taught, not a second lecture.</dd>
            </div>
            <div>
              <dt>How will I know how my child is doing?</dt>
              <dd>The Saturday test paper comes home marked. A one-page note goes to parents at the end of every month.</dd>
            </div>
            <div>
              <dt>Is there a bus at 7:00 pm?</dt>
              <dd>Yes, for Zones A and B. Children in Zone C are collected by a parent; the guard stays until the last child has left.</dd>
            </div>
            <div>
              <dt>Can a student join mid-term?</dt>
              <dd>Yes, if the batch has fewer than {coaching.batch}. The fee is charged for the remaining full months only.</dd>
            </div>
          </dl>
        </div>
      </section>

      <section className={s.cta}>
        <div className={`wrap ${s.ctaIn}`}>
          <h2>See an evening before you decide.</h2>
          <div className={s.ctaBtns}>
            <Link href="/admissions/#visit" className="btn btnRed">
              Ask about a free first week
            </Link>
            <Link href="/timetable/" className="go">
              Evening sessions in the timetable
            </Link>
          </div>
        </div>
      </section>
    </>
  )
}
