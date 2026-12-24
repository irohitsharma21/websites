import { owner } from '@rohit/kit/owner'
import { about } from '@/content/site'
import { IconOut } from '@/lib/icons'
import s from './About.module.css'

const links = [
  { label: 'My own portfolio', href: owner.portfolio, note: 'the real site' },
  { label: 'LinkedIn', href: owner.linkedin, note: 'irohitsharma21' },
  { label: 'GitHub', href: owner.github, note: 'irohitsharma21' },
]

export function About() {
  return (
    <section id="about" data-dusk aria-labelledby="about-h" className={s.section}>
      <div className={`wrap ${s.grid}`}>
        <div className={s.main}>
          <h2 id="about-h">Who you will be working with</h2>
          <p className={s.intro}>
            I am {owner.name}, an AI engineer in {owner.city}. Since {owner.since} I have been a founding AI engineer at a
            voice AI company, where I build voice agents that run in production.
          </p>
          <ul className={s.work}>
            {about.work.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
          <p className={s.edu}>{owner.education.replace(' — ', ', ')}.</p>
          <p className={s.honest}>{about.honest}</p>
        </div>

        <aside className={s.side} aria-labelledby="record-h">
          <h3 id="record-h" className={s.sideTitle}>
            From my own record
          </h3>
          <ul className={s.record}>
            {owner.achievements.map((a) => (
              <li key={a.title} className={s.item}>
                <span className={s.year}>{a.year}</span>
                <span className={s.what}>
                  <strong>{a.title}</strong>
                  <span>{a.detail}</span>
                </span>
              </li>
            ))}
          </ul>
          <ul className={s.links}>
            {links.map((l) => (
              <li key={l.href}>
                <a href={l.href} target="_blank" rel="noopener noreferrer" className={s.link}>
                  <span className={s.linkLabel}>{l.label}</span>
                  <span className={s.linkNote}>{l.note}</span>
                  <IconOut />
                  <span className="vh"> (opens in a new tab)</span>
                </a>
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </section>
  )
}
