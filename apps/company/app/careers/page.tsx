import { LoopVideo } from '@/components/Bits'
import JobBoard from '@/components/JobBoard'
import ui from '@/components/ui.module.css'
import { jobCities, jobs } from '@/content/jobs'
import s from './careers.module.css'

export const metadata = {
  title: 'Careers',
  description: 'Current openings at Uttarpath Group across operations, fleet, warehousing, cold chain, last mile, sales, technology and finance. Filter by function, city and experience.',
}

const how = [
  { big: '7', unit: 'days', title: 'A call within a week', text: 'A recruiter from the city you applied to calls every applicant who meets the listed requirements.' },
  { big: '1', unit: 'visit', title: 'One visit, not three', text: 'The interview and the site walk happen on the same day, at the hub or depot where you would work.' },
  { big: '5', unit: 'days', title: 'An answer either way', text: 'You hear the decision within five working days of the visit, including when it is a no.' },
  { big: '₹0', unit: '', title: 'We never ask for money', text: 'Uttarpath does not charge for applications, uniforms, training or joining. Nobody acting for us should either.' },
]

export default function Careers() {
  return (
    <>
      <section className={s.night}>
        <i id="slot-careers" className={s.slot} aria-hidden="true" />
        <LoopVideo name="road" watch="slot-careers" className={s.film} />
        <div className={`${ui.frame} ${s.nightText}`}>
          <h1>
            <span>Work that leaves at</span> <b>9:00 pm</b> <span>and arrives by morning.</span>
          </h1>
          <p>
            {jobs.length} openings in {jobCities.length} cities. Most of our managers started on a dock or in a control room, and we still hire that way.
          </p>
        </div>
      </section>
      <section className={`${ui.frame} ${s.board}`} aria-label="Openings">
        <JobBoard />
      </section>
      <section className={s.how} aria-labelledby="h-how">
        <div className={ui.frame}>
          <h2 id="h-how">How hiring works</h2>
          <ol>
            {how.map((x) => (
              <li key={x.title}>
                <p className={s.big} aria-hidden="true">
                  {x.big}
                  {x.unit && <small>{x.unit}</small>}
                </p>
                <div>
                  <h3>{x.title}</h3>
                  <p>{x.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  )
}
