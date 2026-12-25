import Link from 'next/link'
import { owner } from '@rohit/kit/owner'
import { waLink } from '@/content/catalog'
import { IconChat, IconMail, IconOut, IconPhone } from '@/lib/icons'
import { Logo } from '@/components/brand/Logo'
import s from './SiteFooter.module.css'

export function SiteFooter() {
  // the two profiles are his, not the studio's, and the links say so
  const lead = owner.name.split(' ')[0]
  return (
    <footer className={s.footer} data-dusk>
      <div className={`wrap ${s.top}`}>
        <h2 className={s.line}>Tell us what your business does. We&rsquo;ll tell you what we&rsquo;d build.</h2>
        <div className={s.reach}>
          <div className={s.buttons}>
            <a className="btn" href={waLink()} target="_blank" rel="noopener">
              <IconChat />
              WhatsApp us
            </a>
            <a className="btn btn--line" href={owner.phoneHref}>
              <IconPhone />
              Call
            </a>
            <a className="btn btn--line" href={owner.emailHref}>
              <IconMail />
              Email
            </a>
          </div>
          <dl className={s.details}>
            <div>
              <dt>Phone and WhatsApp</dt>
              <dd>
                <a href={owner.phoneHref}>{owner.phone}</a>
              </dd>
            </div>
            <div>
              <dt>Email</dt>
              <dd>
                <a href={owner.emailHref}>{owner.email}</a>
              </dd>
            </div>
            <div>
              <dt>Based in</dt>
              <dd>
                {owner.city}, {owner.region}
              </dd>
            </div>
          </dl>
        </div>
      </div>
      <div className={`wrap ${s.bottom}`}>
        <nav aria-label="Footer">
          <ul className={s.links}>
            <li>
              <Link href="/">The street</Link>
            </li>
            <li>
              <Link href="/websites/">All samples</Link>
            </li>
            <li>
              <Link href="/#services">Services</Link>
            </li>
            <li>
              <Link href="/#process">How we work</Link>
            </li>
            <li>
              <Link href="/#about">About</Link>
            </li>
          </ul>
        </nav>
        <ul className={s.links}>
          <li>
            <a href={owner.linkedin} target="_blank" rel="noopener">
              {lead} on LinkedIn <IconOut />
            </a>
          </li>
          <li>
            <a href={owner.github} target="_blank" rel="noopener">
              {lead} on GitHub <IconOut />
            </a>
          </li>
        </ul>
        <p className={s.honest}>
          The businesses shown as samples are fictional. They are concepts we designed and built to show our work; forms
          on them are demos.
        </p>
        <div className={s.sign}>
          <Logo className={s.signLogo} />
          <p>
            A studio in {owner.city}, led by {owner.name}.
          </p>
        </div>
      </div>
    </footer>
  )
}
