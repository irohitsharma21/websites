import { owner } from '@rohit/kit/owner'
import { waLink } from '@/content/catalog'
import { about } from '@/content/site'
import { IconChat, IconMail, IconPhone } from '@/lib/icons'
import s from './Contact.module.css'

export function Contact() {
  return (
    <section id="contact" aria-labelledby="contact-h" className={s.section}>
      <div className="wrap">
        <header className={s.head}>
          <h2 id="contact-h">Tell me about your business</h2>
          <p className={s.lede}>
            Send a WhatsApp message with what you do and where you are. That is the quickest way to reach me.
          </p>
        </header>

        <ul className={s.ways}>
          <li>
            <a href={waLink()} target="_blank" rel="noopener noreferrer" className={`${s.way} ${s.primary}`}>
              <IconChat />
              <span className={s.text}>
                <span className={s.label}>WhatsApp</span>
                <span className={s.value}>{owner.whatsapp}</span>
              </span>
              <span className="vh"> (opens WhatsApp in a new tab)</span>
            </a>
          </li>
          <li>
            <a href={owner.phoneHref} className={s.way}>
              <IconPhone />
              <span className={s.text}>
                <span className={s.label}>Call</span>
                <span className={s.value}>{owner.phone}</span>
              </span>
            </a>
          </li>
          <li>
            <a href={owner.emailHref} className={s.way}>
              <IconMail />
              <span className={s.text}>
                <span className={s.label}>Email</span>
                <span className={s.value}>{owner.email}</span>
              </span>
            </a>
          </li>
        </ul>

        <p className={s.based}>{about.based}</p>
      </div>
    </section>
  )
}
