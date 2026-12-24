import Link from 'next/link'
import NetworkMap from '@/components/NetworkMap'
import Arrow from '@/components/Arrow'
import ui from '@/components/ui.module.css'
import { brand } from '@/content/site'
import { cities, counts, serviceNames, states } from '@/content/network'
import s from './network.module.css'

export const metadata = {
  title: 'Network and locations',
  description: 'The Uttarpath network: 24 cities from Amritsar to Varanasi, with road distances and typical transit times between any two of them.',
}

export default function Network() {
  return (
    <>
      <section className={`${ui.frame} ${ui.pageTop}`}>
        <h1 className={ui.h1}>The network, city by city.</h1>
        <p className={ui.lede}>
          {counts.cities} cities, {counts.hubs} hubs and {counts.lanes} lanes along NH-44 and NH-19 and their branches. Choose an origin and a destination to see the road
          distance and the typical transit time.
        </p>
      </section>

      <section className={`${ui.frame} ${s.tool}`} aria-label="Lane planner">
        <NetworkMap />
      </section>

      <section className={`${ui.frame} ${ui.section}`} aria-labelledby="h-loc">
        <div className={ui.grid}>
          <div className={ui.head}>
            <h2 className={ui.h2} id="h-loc">
              Locations
            </h2>
            <p>Every depot takes road freight. Depot addresses and gate timings are shared when a pickup or delivery is booked.</p>
            <div className={s.office}>
              <h3>Head office and Faridabad hub</h3>
              <p>{brand.address}</p>
              <p>
                {brand.phone}
                <br />
                {brand.hours}
              </p>
            </div>
          </div>
          <div className={`${ui.body} ${s.states}`}>
            {states.map((st) => {
              const list = cities.filter((c) => c.state === st)
              return (
                <section key={st} aria-label={st}>
                  <h3>{st}</h3>
                  <ul>
                    {list.map((c) => (
                      <li key={c.id}>
                        <span className={s.city}>
                          <i className={c.hub ? s.hub : s.depot} aria-hidden="true" />
                          {c.name}
                        </span>
                        <span className={s.type}>{c.hub ? 'Hub' : 'Depot'}</span>
                        <span className={s.svc}>
                          {c.services
                            .filter((v) => v !== 'freight')
                            .map((v) => serviceNames[v])
                            .join(', ') || 'Road freight only'}
                        </span>
                      </li>
                    ))}
                  </ul>
                </section>
              )
            })}
          </div>
        </div>
      </section>

      <section className={`${ui.frame} ${s.ask}`}>
        <p>Shipping to a town that is not on the map? We deliver beyond the depots through partner carriers, on the same consignment note.</p>
        <Link href="/contact/" className={ui.more}>
          Ask about a lane <Arrow size={14} />
        </Link>
      </section>
    </>
  )
}
