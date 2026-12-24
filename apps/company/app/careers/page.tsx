import JobBoard from '@/components/JobBoard'
import ui from '@/components/ui.module.css'
import { jobCities, jobs } from '@/content/jobs'
import s from './careers.module.css'

export const metadata = {
  title: 'Careers',
  description: 'Current openings at Uttarpath Group across operations, fleet, warehousing, cold chain, last mile, sales, technology and finance. Filter by function, city and experience.',
}

export default function Careers() {
  return (
    <>
      <section className={`${ui.frame} ${ui.pageTop}`}>
        <h1 className={ui.h1}>Work that leaves at <span className={ui.nb}>9:00 pm</span> and arrives by morning.</h1>
        <p className={ui.lede}>
          {jobs.length} openings in {jobCities.length} cities. Most of our managers started on a dock or in a control room, and we still hire that way.
        </p>
      </section>
      <section className={`${ui.frame} ${s.board}`} aria-label="Openings">
        <JobBoard />
      </section>
      <section className={`${ui.frame} ${ui.section}`} aria-labelledby="h-how">
        <div className={ui.grid}>
          <div className={ui.head}>
            <h2 className={ui.h2} id="h-how">
              How hiring works
            </h2>
          </div>
          <dl className={`${ui.body} ${s.how}`}>
            <div>
              <dt>A call within a week</dt>
              <dd>A recruiter from the city you applied to calls every applicant who meets the listed requirements.</dd>
            </div>
            <div>
              <dt>One visit, not three</dt>
              <dd>The interview and the site walk happen on the same day, at the hub or depot where you would work.</dd>
            </div>
            <div>
              <dt>An answer either way</dt>
              <dd>You hear the decision within five working days of the visit, including when it is a no.</dd>
            </div>
            <div>
              <dt>We never ask for money</dt>
              <dd>Uttarpath does not charge for applications, uniforms, training or joining. Nobody acting for us should either.</dd>
            </div>
          </dl>
        </div>
      </section>
    </>
  )
}
