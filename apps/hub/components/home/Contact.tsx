import { owner } from '@rohit/kit/owner'
import { Picture } from '@rohit/kit/picture'
import { img, waLink } from '@/content/catalog'
import { about } from '@/content/site'
import { IconChat, IconMail, IconPhone } from '@/lib/icons'
import s from './Contact.module.css'

export function Contact() {
  const lamp = img('street/fg/lamp')
  return (
    <section id="contact" data-dusk aria-labelledby="contact-h" className={s.section}>
      {lamp ? (
        <div className={s.lamp} aria-hidden="true">
          <span className={s.glow} />
          <Picture img={lamp} alt="" sizes="200px" placeholder="none" imgClassName={s.lampImg} />
        </div>
      ) : null}
      <div className={`wrap ${s.inner}`}>
        <h2 id="contact-h" className={s.line}>
          Tell us about your business.
        </h2>
        <p className={s.lede}>
          Send a WhatsApp message with what you do and where you are. That is the quickest way to reach us, and it goes to{' '}
          {owner.name}, who leads {owner.brand}. {about.based}
        </p>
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
      </div>
    </section>
  )
}
