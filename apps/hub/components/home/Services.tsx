import Link from 'next/link'
import { visibleCategories } from '@/content/catalog'
import { services } from '@/content/site'
import { IconArrow } from '@/lib/icons'
import s from './Services.module.css'

export function Services() {
  const withSamples = new Set(visibleCategories.map((c) => c.id))
  return (
    <section id="services" aria-labelledby="services-h" className={s.section}>
      <div className="wrap">
        <header className={s.head}>
          <h2 id="services-h">What I build</h2>
          <p className={s.lede}>
            Four things, on their own or together. One person does all of it, so nothing gets lost between a designer, a
            developer and an agency.
          </p>
        </header>
        <ul className={s.rows}>
          {services.map((sv) => (
            <li key={sv.id} className={s.row}>
              <h3 className={s.name}>{sv.title}</h3>
              <div className={s.body}>
                {sv.body.map((line) => (
                  <p key={line}>{line}</p>
                ))}
                {sv.category && withSamples.has(sv.category) ? (
                  <Link href="/websites/" className={s.more}>
                    See the samples
                    <IconArrow />
                  </Link>
                ) : null}
              </div>
              <p className={s.good}>
                <span className={s.goodLabel}>Good for</span>
                {sv.goodFor}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
