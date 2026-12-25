import Link from 'next/link'
import { Checklist } from '@/components/Checklist'
import { PageHead } from '@/components/PageHead'
import { Bit } from '@/components/Scene'
import { VisitForm } from '@/components/VisitForm'
import { school, seats, steps } from '@/content/school'
import s from '@/components/admissions.module.css'

export const metadata = {
  title: 'Admissions 2027–28: steps, seats and documents',
  description:
    'How admission works at Sheesham Grove School, Meerut: six dated steps, seats open by class, the age rule, a documents checklist and a campus visit request.',
}

export default function Admissions() {
  return (
    <>
      <PageHead
        title={
          <>
            Admission for <span className="nb">2027–28,</span> step by step.
          </>
        }
      >
        Forms are accepted until {school.formDeadline}. The session begins on Thursday, 1 Apr 2027. Here is every step in
        order, with its date.
      </PageHead>

      <section className="section">
        <div className="wrap">
          <h2>Six steps, each with a date</h2>
          <ol className={s.steps}>
            {steps.map((st) => (
              <li key={st.title} className={s.step}>
                <p className={s.when}>{st.when}</p>
                <div className={s.stepBody}>
                  <h3>{st.title}</h3>
                  <p>{st.body}</p>
                  {st.bring ? <p className={s.bring}>Bring: {st.bring}.</p> : null}
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section soft" id="seats">
        <div className={`wrap ${s.cols}`}>
          <div>
            <h2>Seats open, class by class</h2>
            <p className="lede">
              Nursery is the main entry point, with two sections of 24. In other classes we admit only as many children
              as have left, so that no section grows beyond its size.
            </p>
            <p className="lede">
              Age is counted on 31 Mar 2027. A child who is a month or two short can still meet us; we decide after the
              conversation, not by the calendar alone.
            </p>
            <div className="side">
              <Bit name="yard/l-noon" sizes="(min-width: 900px) 38vw, 100vw" />
            </div>
          </div>
          <div>
            <table className={s.seats}>
              <thead>
                <tr>
                  <th scope="col">Class</th>
                  <th scope="col">Age completed by 31 Mar 2027</th>
                  <th scope="col">Seats open</th>
                </tr>
              </thead>
              <tbody>
                {seats.map((r) => (
                  <tr key={r.cls}>
                    <th scope="row">{r.cls}</th>
                    <td>{r.age || <span className={s.closed}>—</span>}</td>
                    <td>{r.open ? r.open : <span className={s.closed}>No new admissions</span>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className={s.seatNote}>Counted on 21 Dec 2026. The office has today’s number.</p>
          </div>
        </div>
      </section>

      <section className="section" id="documents">
        <div className={`wrap ${s.cols}`}>
          <div>
            <h2>Documents to bring with the form</h2>
            <p className="lede">
              Choose the class and tick things off as you find them. Photocopies are enough; we look at originals and
              hand them back across the desk.
            </p>
            <div className="side">
              <Bit name="cards/form" sizes="(min-width: 900px) 38vw, 100vw" />
            </div>
          </div>
          <Checklist />
        </div>
      </section>

      <section className="section soft" id="visit">
        <div className={`wrap ${s.cols}`}>
          <div>
            <h2>Book a campus visit, or just ask</h2>
            <p className="lede">
              Visits run between 9:00 am and 12:30 pm, when classes are on. Somebody from the admissions desk walks with
              you: classrooms, labs, the ground, the bus bay.
            </p>
            <p className="lede">
              Prefer to talk first? The office is open {school.office}, on {school.phone}.
            </p>
            <p className="lede">
              <Link href="/fees/" className="go">
                Work out the fees before you come
              </Link>
            </p>
          </div>
          <VisitForm />
        </div>
      </section>
    </>
  )
}
