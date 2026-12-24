import { Shell } from '@/components/Shell'
import { Poster } from '@/components/Poster'
import { MonthWheel } from '@/components/MonthWheel'
import { ServicesRun } from '@/components/ServicesRun'
import { CalcShow } from '@/components/CalcShow'
import { EnquiryForm } from '@/components/EnquiryForm'
import { firm, promises } from '@/content/firm'
import { isoOf } from '@/lib/calendar'
import s from './home.module.css'

const BUILT = isoOf(new Date())

export default function Home() {
  return (
    <Shell current="home">
      <Poster asOn={BUILT} />
      <MonthWheel />
      <ServicesRun />

      <section className={s.calc} aria-labelledby="calc-h">
        <div className={s.head}>
          <h2 id="calc-h">Three calculators that show their working</h2>
          <p>Free, nothing to sign up for. Each states what it assumes and gives you a link to share.</p>
        </div>
        <CalcShow />
      </section>

      <section className={s.firmBand} aria-labelledby="firm-h">
        <div className={s.firm}>
          <div>
            <h2 id="firm-h">Two partners, and you will know both</h2>
            <p className={s.firmLede}>
              {firm.partners[0].name} looks after income tax and audit; {firm.partners[1].name} looks after GST, payroll and company law. One of them signs your work, and it is the same one who picks up when you call.
            </p>
            <ul className={s.promises}>
              {promises.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          </div>
          <dl className={s.office}>
            <div>
              <dt>Office</dt>
              <dd>{firm.address}</dd>
            </div>
            <div>
              <dt>Telephone</dt>
              <dd>{firm.phone}</dd>
            </div>
            {firm.hours.map(([d, h]) => (
              <div key={d}>
                <dt>{d}</dt>
                <dd>{h}</dd>
              </div>
            ))}
            {firm.partners.map((p) => (
              <div key={p.name}>
                <dt>{p.name}, partner</dt>
                <dd>{p.work}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section id="enquire" className={s.enquireBand} aria-labelledby="enq-h">
        <div className={s.enquire}>
          <div className={s.enqHead}>
            <h2 id="enq-h">Ask for a fee note</h2>
            <p>Tell us what you need. We call back within one working day and put the fee in writing before any work starts.</p>
          </div>
          <div className={s.formSheet}>
            <EnquiryForm />
          </div>
        </div>
      </section>
    </Shell>
  )
}
