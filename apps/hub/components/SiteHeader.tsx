import Link from 'next/link'
import { owner } from '@rohit/kit/owner'
import { waLink } from '@/content/catalog'
import { IconChat, IconMail, IconPhone } from '@/lib/icons'
import { Logo } from '@/components/brand/Logo'
import s from './SiteHeader.module.css'

const NAV = [
  { href: '/websites/', label: 'Samples' },
  { href: '/#services', label: 'Services' },
  { href: '/#process', label: 'How we work' },
  { href: '/#about', label: 'About' },
]

/** Header for the inner pages (on the night ground). The home page has its own bar on the sky. */
export function SiteHeader({ current }: { current?: string }) {
  return (
    <header className={s.header} data-dusk>
      <div className={`wrap ${s.row}`} data-wide={current === '/websites/' || undefined}>
        <Link href="/" className={s.brand}>
          <Logo className={s.logo} />
          <span className={s.tag}>Websites · chatbots · voice agents</span>
        </Link>
        <nav className={s.nav} aria-label="Main">
          <ul>
            {NAV.map((n) => (
              <li key={n.href}>
                <Link href={n.href} aria-current={current === n.href ? 'page' : undefined}>
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className={s.contact}>
          <a className={s.quiet} href={owner.phoneHref} aria-label={`Call ${owner.brand} on ${owner.phone}`}>
            <IconPhone />
            <span>Call</span>
          </a>
          <a className={s.quiet} href={owner.emailHref} aria-label={`Email ${owner.brand} at ${owner.email}`}>
            <IconMail />
            <span>Email</span>
          </a>
          <a className={`btn ${s.wa}`} href={waLink()} target="_blank" rel="noopener">
            <IconChat />
            WhatsApp
          </a>
        </div>
      </div>
    </header>
  )
}
