import Link from 'next/link'
import NightHero from '@/components/NightHero'
import JourneyScene from '@/components/JourneyScene'
import { CountUp, LoopVideo } from '@/components/Bits'
import Arrow from '@/components/Arrow'
import ui from '@/components/ui.module.css'
import { brand, services } from '@/content/site'
import { cities, counts } from '@/content/network'
import { jobCities, jobs } from '@/content/jobs'
import s from './page.module.css'

const latest = [...jobs].sort((a, b) => Date.parse(b.posted) - Date.parse(a.posted)).slice(0, 4)
const film: Record<string, string> = { 'road-freight': 'road', warehousing: 'warehouse', 'cold-chain': 'cold', 'last-mile': 'lastmile' }
const trunk = ['amritsar', 'jalandhar', 'ludhiana', 'ambala', 'karnal', 'panipat', 'delhi', 'faridabad', 'mathura', 'agra', 'kanpur', 'prayagraj', 'varanasi'].map((id) => cities.find((c) => c.id === id)!)

export default function Home() {
  return (
    <>
      <NightHero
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
        <h1 className={s.h1}>Amritsar to Varanasi on one consignment note.</h1>
        <p className={s.lede}>Scheduled trucks, warehouses, cold rooms and city delivery across {counts.cities} cities of North India. Pick two and watch the road.</p>
      </NightHero>

      <section className={s.figures} aria-label="The network in figures">
        <dl className={ui.frame}>
          <div>
            <dd>
              <CountUp to={counts.cities} />
            </dd>
            <dt>cities served</dt>
          </div>
          <div>
            <dd>
              <CountUp to={counts.hubs} />
            </dd>
            <dt>cross-dock hubs</dt>
          </div>
          <div>
            <dd>
              <CountUp to={counts.warehouses} />
            </dd>
            <dt>warehouses</dt>
          </div>
          <div>
            <dd>
              <CountUp to={counts.cold} />
            </dd>
            <dt>cold-chain points</dt>
          </div>
        </dl>
      </section>

      <JourneyScene />

      <section className={s.services} aria-labelledby="h-services">
        <div className={`${ui.frame} ${s.servicesHead}`}>
          <h2 id="h-services">Four services on one account</h2>
          <p>One contract, one tracking link, one person to call.</p>
        </div>
        <div className={s.panels}>
          {services.map((v, i) => (
            <article key={v.id} className={s.panel}>
              <i id={`slot-${v.id}`} className={s.slot} style={{ top: `${i * 100}svh` }} aria-hidden="true" />
              <LoopVideo name={film[v.id]} watch={`slot-${v.id}`} className={s.film} />
              <div className={`${ui.frame} ${s.panelText}`}>
                <h3>{v.name}</h3>
                <div className={s.panelBar}>
                  <p>{v.line}</p>
                  <Link href={`/services/#${v.id}`} className={ui.more}>
                    What is included <Arrow size={14} />
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className={s.story} aria-labelledby="h-name">
        <div className={s.ticker} aria-hidden="true">
          <div>
            {[0, 1].map((k) => (
              <p key={k}>
                {trunk.map((c) => (
                  <span key={c.id} className={c.hub ? s.tickHub : undefined}>
                    {c.name}
                  </span>
                ))}
              </p>
            ))}
          </div>
        </div>
        <div className={`${ui.frame} ${ui.grid} ${s.storyIn}`}>
          <h2 className={ui.h2} id="h-name">
            The northern road
          </h2>
          <div>
            <p className={s.storyLead}>
              Uttarapatha, “the northern road”, carried trade from the north-west to the Ganga plain more than two thousand years ago. It became the Grand Trunk
              Road. Most of it is now <span className={ui.nb}>NH-44</span> and <span className={ui.nb}>NH-19</span>.
            </p>
            <p className={s.storyText}>
              Our trunk lane follows it, with the head office and largest hub at Faridabad on Mathura Road. {brand.operating} runs the trucks and hubs; warehousing,
              cold chain and last-mile delivery work from the same booking and the same consignment number.
            </p>
          </div>
        </div>
      </section>

      <section className={`${ui.frame} ${s.careers}`} aria-labelledby="h-careers">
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
        <div className={`${ui.frame} ${s.closeIn}`}>
          <h2 id="h-close">Tell us the lane.</h2>
          <div className={s.closeSide}>
            <p>Send the origin, the destination and what is moving. The branch nearest your pickup point replies with a time and a rate within one working day.</p>
            <Link href="/contact/" className={ui.btn}>
              Send a freight enquiry <Arrow />
            </Link>
          </div>
        </div>
      </section>
    </>
  )
}
