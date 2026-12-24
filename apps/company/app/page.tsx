import Link from 'next/link'
import NetworkMap from '@/components/NetworkMap'
import Arrow from '@/components/Arrow'
import ui from '@/components/ui.module.css'
import { brand, journey, services } from '@/content/site'
import { counts } from '@/content/network'
import { jobCities, jobs } from '@/content/jobs'
import s from './page.module.css'

const latest = [...jobs].sort((a, b) => Date.parse(b.posted) - Date.parse(a.posted)).slice(0, 4)

export default function Home() {
  return (
    <>
      <section className={`${ui.frame} ${s.hero}`}>
        <NetworkMap
          variant="compact"
          after={
            <div className={s.cta}>
              <Link href="/network/" className={ui.btn}>
                Open the full network <Arrow />
              </Link>
              <Link href="/contact/" className={ui.more}>
                Ask for a rate <Arrow size={14} />
              </Link>
            </div>
          }
        >
          <h1 className={ui.h1}>Amritsar to Varanasi on one consignment note.</h1>
          <p className={`${ui.lede} ${s.lede}`}>
            Uttarpath Group runs scheduled trucks, warehouses, cold rooms and city delivery between {counts.cities} cities of North India. Pick two
            of them and see how long the road takes.
          </p>
        </NetworkMap>
      </section>

      <section className={ui.frame} aria-label="The network in figures">
        <dl className={`${ui.grid} ${s.figures}`}>
          <div>
            <dt>Cities served</dt>
            <dd>{counts.cities}</dd>
          </div>
          <div>
            <dt>Cross-dock hubs</dt>
            <dd>{counts.hubs}</dd>
          </div>
          <div>
            <dt>Warehouses</dt>
            <dd>{counts.warehouses}</dd>
          </div>
          <div>
            <dt>Cold-chain points</dt>
            <dd>{counts.cold}</dd>
          </div>
        </dl>
      </section>

      <section className={`${ui.frame} ${ui.section}`} aria-labelledby="h-services">
        <div className={ui.grid}>
          <div className={ui.head}>
            <h2 className={ui.h2} id="h-services">
              Four services on one account
            </h2>
            <p>One contract, one tracking link and one person to call, whether the goods are on a truck, on a rack or at a shop counter.</p>
          </div>
          <ul className={`${ui.body} ${s.services}`}>
            {services.map((v) => (
              <li key={v.id}>
                <Link href={`/services/#${v.id}`}>
                  <h3 className={ui.h3}>{v.name}</h3>
                  <p>{v.line}</p>
                  <Arrow size={18} />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className={s.band} aria-labelledby="h-journey">
        <div className={`${ui.frame} ${ui.section}`}>
          <div className={ui.grid}>
            <div className={ui.head}>
              <h2 className={ui.h2} id="h-journey">
                What happens after you book
              </h2>
              <p>{journey.title}, 803 km through two hubs. The times are the ones we plan to, not the best we have ever managed.</p>
            </div>
            <ol className={`${ui.body} ${s.journey}`}>
              {journey.steps.map((st, i) => (
                <li key={st.time} className={i === 0 || i === journey.steps.length - 1 ? s.end : undefined}>
                  <p className={s.time}>{st.time}</p>
                  <p className={s.place}>{st.place}</p>
                  <p className={s.what}>{st.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section className={`${ui.frame} ${ui.section}`} aria-labelledby="h-name">
        <div className={ui.grid}>
          <div className={ui.head}>
            <h2 className={ui.h2} id="h-name">
              The northern road
            </h2>
          </div>
          <div className={`${ui.body} ${s.story}`}>
            <p className={s.storyLead}>
              Uttarapatha, “the northern road”, carried trade from the north-west to the Ganga plain more than two thousand years ago. It became the Grand
              Trunk Road. Most of it is now <span className={ui.nb}>NH-44</span> and <span className={ui.nb}>NH-19</span>.
            </p>
            <div className={s.storyCols}>
              <p>
                Our trunk lane follows that road from Amritsar through Ludhiana, Ambala and Delhi to Kanpur and Varanasi, with branches to Chandigarh, Dehradun,
                Jaipur, Lucknow and Gorakhpur. The head office and the largest hub are at Faridabad, on Mathura Road, where the two highways meet the capital.
              </p>
              <p>
                {brand.operating} runs the trucks and hubs. Warehousing, cold chain and last-mile delivery are separate teams inside the same group, working
                from the same booking and the same consignment number, so a carton never has to be handed from one company to another.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className={`${ui.frame} ${ui.section} ${ui.ruleTop}`} aria-labelledby="h-careers">
        <div className={ui.grid}>
          <div className={ui.head}>
            <h2 className={ui.h2} id="h-careers">
              Work at Uttarpath
            </h2>
            <p>
              {jobs.length} openings in {jobCities.length} cities, from the dock floor to the tracking platform.
            </p>
            <Link href="/careers/" className={`${ui.more} ${s.all}`}>
              See all openings <Arrow size={14} />
            </Link>
          </div>
          <ul className={`${ui.body} ${s.jobs}`}>
            {latest.map((j) => (
              <li key={j.slug}>
                <Link href={`/careers/${j.slug}/`}>
                  <span className={s.jobTitle}>{j.title}</span>
                  <span className={s.jobMeta}>{j.fn}</span>
                  <span className={s.jobMeta}>{j.city}</span>
                  <Arrow size={16} />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className={s.close} aria-labelledby="h-close">
        <div className={`${ui.frame} ${ui.grid} ${s.closeIn}`}>
          <h2 className={ui.h2} id="h-close">
            Tell us the lane. We will tell you the time and the rate.
          </h2>
          <div className={s.closeSide}>
            <p>Send the origin, the destination and what is moving. The branch nearest your pickup point replies within one working day.</p>
            <Link href="/contact/" className={`${ui.btn} ${s.closeBtn}`}>
              Send a freight enquiry <Arrow />
            </Link>
          </div>
        </div>
      </section>
    </>
  )
}
