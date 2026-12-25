import Link from 'next/link'
import Arrow from '@/components/Arrow'
import { LoopVideo } from '@/components/Bits'
import ServiceTruck from '@/components/ServiceTruck'
import ui from '@/components/ui.module.css'
import { services } from '@/content/site'
import { cities, counts, type Service } from '@/content/network'
import s from './services.module.css'

export const metadata = {
  title: 'Services',
  description: 'Road freight, warehousing, cold chain and last-mile delivery from Uttarpath Group: what is included, who it is for and how it is charged.',
}

const film: Record<string, string> = { 'road-freight': 'road', warehousing: 'warehouse', 'cold-chain': 'cold', 'last-mile': 'lastmile' }
const key: Record<string, Service> = { 'road-freight': 'freight', warehousing: 'warehouse', 'cold-chain': 'cold', 'last-mile': 'lastmile' }
// The one figure to remember about each service.
const figure: Record<string, { big: string; unit?: string; text: string }> = {
  'road-freight': { big: '9:00', unit: 'pm', text: 'The line haul leaves. Book by 6:00 pm and your load is on it.' },
  warehousing: { big: String(counts.warehouses), text: 'warehouses next to the highway, so your stock sits closer to your buyers.' },
  'cold-chain': { big: '−18', unit: '°C', text: 'and below for frozen. +2 °C to +8 °C for chilled.' },
  'last-mile': { big: '3', text: 'delivery attempts as standard, with a call before arrival.' },
}

export default function Services() {
  return (
    <>
      <ServiceTruck />

      {services.map((v) => {
        const at = cities.filter((c) => c.services.includes(key[v.id]))
        const f = figure[v.id]
        return (
          <section key={v.id} id={v.id} className={s.chapter} data-film={film[v.id]} aria-labelledby={`h-${v.id}`}>
            <div className={s.stick}>
              <i id={`slot-${v.id}`} className={s.slot} aria-hidden="true" />
              <LoopVideo name={film[v.id]} watch={`slot-${v.id}`} className={s.film} />
              <div className={s.name}>
                <h2 id={`h-${v.id}`}>{v.name}</h2>
                <p>{v.line}</p>
              </div>
            </div>
            <div className={s.sheet}>
              <p className={s.figure}>
                <strong>
                  {f.big}
                  {f.unit && <small>{f.unit}</small>}
                </strong>{' '}
                <span>{f.text}</span>
              </p>
              <p className={s.intro}>{v.body}</p>
              <div>
                <h3>What is included</h3>
                <ul className={s.included}>
                  {v.included.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h3>Who it is for</h3>
                <p>{v.forWhom}</p>
              </div>
              <div>
                <h3>How it is charged</h3>
                <p>{v.charged}</p>
              </div>
              <div>
                <h3>{at.length === cities.length ? `All ${at.length} cities` : `In ${at.length} cities`}</h3>
                <ul className={s.cities}>
                  {at.map((c) => (
                    <li key={c.id} data-hub={c.hub || undefined}>
                      {c.name}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>
        )
      })}

      <section className={s.next} aria-labelledby="h-next">
        <div className={ui.frame}>
          <h2 id="h-next">Not sure which one fits?</h2>
          <div className={s.nextBar}>
            <p>Send us the lane, the load and how often it moves. We will reply with the service that suits it and a rate.</p>
            <div className={s.nextLinks}>
              <Link href="/contact/" className={s.dark}>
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
