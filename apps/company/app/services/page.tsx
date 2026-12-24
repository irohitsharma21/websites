import Link from 'next/link'
import Arrow from '@/components/Arrow'
import ui from '@/components/ui.module.css'
import { services } from '@/content/site'
import { cities, type Service } from '@/content/network'
import s from './services.module.css'

export const metadata = {
  title: 'Services',
  description: 'Road freight, warehousing, cold chain and last-mile delivery from Uttarpath Group: what is included, who it is for and how it is charged.',
}

const film: Record<string, string> = { 'road-freight': 'road', warehousing: 'warehouse', 'cold-chain': 'cold', 'last-mile': 'lastmile' }
const key: Record<string, Service> = { 'road-freight': 'freight', warehousing: 'warehouse', 'cold-chain': 'cold', 'last-mile': 'lastmile' }
function where(id: string) {
  const list = cities.filter((c) => c.services.includes(key[id]))
  if (list.length === cities.length) return `All ${cities.length} cities on the network.`
  return `${list.length} cities: ${list.map((c) => c.name).join(', ')}.`
}

export default function Services() {
  return (
    <>
      <section className={`${ui.frame} ${ui.pageTop}`}>
        <h1 className={ui.h1}>Four services. Use one, or all of them.</h1>
        <p className={ui.lede}>Each is sold on its own. Together they run on one booking and one consignment number, so nothing is re-entered and nothing waits for a handover.</p>
        <nav aria-label="On this page" className={s.jump}>
          <ul>
            {services.map((v) => (
              <li key={v.id}>
                <a href={`#${v.id}`}>{v.name}</a>
              </li>
            ))}
          </ul>
        </nav>
      </section>

      {services.map((v) => (
        <section key={v.id} id={v.id} className={`${ui.frame} ${s.service}`} aria-labelledby={`h-${v.id}`}>
          <div className={`${ui.grid} ${s.in}`}>
            <div className={ui.head}>
              <h2 className={ui.h2} id={`h-${v.id}`}>
                {v.name}
              </h2>
              <p>{v.line}</p>
              <img className={s.pic} src={`/media/${film[v.id]}.jpg`} alt="" width={1280} height={720} loading="lazy" decoding="async" />
            </div>
            <div className={`${ui.body} ${s.detail}`}>
              <p className={s.intro}>{v.body}</p>
              <div className={s.included}>
                <h3>What is included</h3>
                <ul>
                  {v.included.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              </div>
              <dl className={s.facts}>
                <div>
                  <dt>Who it is for</dt>
                  <dd>{v.forWhom}</dd>
                </div>
                <div>
                  <dt>How it is charged</dt>
                  <dd>{v.charged}</dd>
                </div>
                <div>
                  <dt>Where</dt>
                  <dd>{where(v.id)}</dd>
                </div>
              </dl>
            </div>
          </div>
        </section>
      ))}

      <section className={`${ui.frame} ${ui.section}`}>
        <div className={`${ui.grid} ${s.next}`}>
          <h2 className={ui.h2}>Not sure which one fits?</h2>
          <div>
            <p>Send us the lane, the load and how often it moves. We will reply with the service that suits it and a rate.</p>
            <div className={s.nextLinks}>
              <Link href="/contact/" className={ui.btn}>
                Send a freight enquiry <Arrow />
              </Link>
              <Link href="/network/" className={ui.more}>
                Check a transit time <Arrow size={14} />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
