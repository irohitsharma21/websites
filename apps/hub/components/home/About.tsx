import { owner } from '@rohit/kit/owner'
import { Picture } from '@rohit/kit/picture'
import { img } from '@/content/catalog'
import { about } from '@/content/site'
import { IconOut } from '@/lib/icons'
import s from './About.module.css'

// The studio is the subject. The person who leads it is named, and his background is stated as his own.
const first = owner.name.split(' ')[0]
const links = [
  { label: `${first} on LinkedIn`, href: owner.linkedin, note: 'irohitsharma21' },
  { label: `${first} on GitHub`, href: owner.github, note: 'irohitsharma21' },
]

export function About() {
  const on = img('street/on/rohit')
  const off = img('street/off/rohit')
  return (
    <section id="about" data-dusk aria-labelledby="about-h" className={s.section}>
      <div className={`wrap ${s.grid}`}>
        {on ? (
          <div className={s.shop} aria-hidden="true">
            {off ? <Picture img={off} alt="" sizes="(min-width: 900px) 420px, 80vw" placeholder="none" imgClassName={s.shopImg} /> : null}
            <Picture img={on} alt="" sizes="(min-width: 900px) 420px, 80vw" placeholder="none" className={s.lit} imgClassName={s.shopImg} />
          </div>
        ) : null}
        <div className={s.main}>
          <h2 id="about-h" className={s.name}>
            {owner.brand}
          </h2>
          <p className={s.intro}>{about.studio}</p>
          <h3 className={s.leadH}>Led by {owner.name}, an AI engineer</h3>
          <p className={s.lead}>
            Since {owner.since}, {first} has been a founding AI engineer at a voice AI company, where he builds voice agents that
            run in production.
          </p>
          <ul className={s.work}>
            {about.work.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
          <p className={s.honest}>{about.honest}</p>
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
        </div>
      </div>
    </section>
  )
}
