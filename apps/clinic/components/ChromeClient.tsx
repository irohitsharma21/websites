'use client'
import { useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { setLang, setSize, useLang, useSize, type Size } from '@/lib/prefs'
import { T } from './T'
import { IconAsk, IconBook, IconDoctors, IconVisit } from './Icons'
import s from './chrome.module.css'

export const askAssistant = () => window.dispatchEvent(new CustomEvent('tasalli-ask'))

export function LangSwitch() {
  const lang = useLang()
  return (
    <div className={s.lang} role="group" aria-label="Language / भाषा">
      <button type="button" lang="en" className={`${s.langBtn} ${s.langEn}`} aria-pressed={lang === 'en'} onClick={() => setLang('en')}>
        English
      </button>
      <button type="button" lang="hi" className={`${s.langBtn} ${s.langHi}`} aria-pressed={lang === 'hi'} onClick={() => setLang('hi')}>
        हिंदी
      </button>
    </div>
  )
}

const SIZES: { id: Size; en: string; hi: string }[] = [
  { id: 'md', en: 'Text size: normal', hi: 'अक्षर: सामान्य' },
  { id: 'lg', en: 'Text size: large', hi: 'अक्षर: बड़े' },
  { id: 'xl', en: 'Text size: largest', hi: 'अक्षर: सबसे बड़े' },
]
export function TextSize() {
  const size = useSize()
  const lang = useLang()
  return (
    <div className={s.size} role="group" aria-label={lang === 'hi' ? 'अक्षर का आकार' : 'Text size'}>
      <span className={s.sizeLabel} aria-hidden>
        <T en="Text size" hi="अक्षर" />
      </span>
      {SIZES.map((z) => (
        <button
          key={z.id}
          type="button"
          className={`${s.sizeBtn} ${s[`size_${z.id}`]}`}
          aria-pressed={size === z.id}
          aria-label={lang === 'hi' ? z.hi : z.en}
          title={lang === 'hi' ? z.hi : z.en}
          onClick={() => setSize(z.id)}
        >
          A
        </button>
      ))}
    </div>
  )
}

const LINKS = [
  { href: '/book/', en: 'Book a time', hi: 'समय बुक करें', sEn: 'Book', sHi: 'बुकिंग', Icon: IconBook },
  { href: '/doctors/', en: 'Doctors', hi: 'डॉक्टर', sEn: 'Doctors', sHi: 'डॉक्टर', Icon: IconDoctors },
  { href: '/visit/', en: 'Timings and directions', hi: 'समय और रास्ता', sEn: 'Visit', sHi: 'रास्ता', Icon: IconVisit },
]

export function TopNav() {
  const path = usePathname()
  return (
    <nav className={s.nav} aria-label="Main">
      <ul>
        {LINKS.map((l) => (
          <li key={l.href}>
            <Link href={l.href} className={s.navLink} aria-current={path === l.href ? 'page' : undefined}>
              <T en={l.en} hi={l.hi} />
            </Link>
          </li>
        ))}
        <li>
          <button type="button" className={s.navAsk} onClick={askAssistant} aria-haspopup="dialog">
            <T en="Ask a question" hi="सवाल पूछें" />
          </button>
        </li>
      </ul>
    </nav>
  )
}

/** Phone and tablet: four labelled destinations, always in the same place. */
const TITLES: Record<string, [string, string]> = {
  '/': ['Tasalli Clinic · Multi-speciality clinic in Indirapuram, Ghaziabad', 'तसल्ली क्लिनिक · इंदिरापुरम, ग़ाज़ियाबाद'],
  '/book/': ['Find a doctor and book a time · Tasalli Clinic', 'डॉक्टर खोजें और समय बुक करें · तसल्ली क्लिनिक'],
  '/doctors/': ['Doctors and OPD days · Tasalli Clinic', 'डॉक्टर और ओपीडी के दिन · तसल्ली क्लिनिक'],
  '/visit/': ['Timings, directions and reports · Tasalli Clinic', 'समय, रास्ता और रिपोर्ट · तसल्ली क्लिनिक'],
}

export function BottomBar() {
  const path = usePathname()
  const lang = useLang()
  // The browser tab follows the chosen language too.
  useEffect(() => {
    const t = TITLES[path]
    if (t) document.title = t[lang === 'hi' ? 1 : 0]
  }, [lang, path])
  return (
    <nav className={s.bottom} aria-label="Quick links">
      {LINKS.map(({ href, sEn, sHi, Icon }) => (
        <Link key={href} href={href} className={s.bottomItem} aria-current={path === href ? 'page' : undefined}>
          <Icon />
          <span>
            <T en={sEn} hi={sHi} />
          </span>
        </Link>
      ))}
      <button type="button" className={s.bottomItem} onClick={askAssistant}>
        <IconAsk />
        <span>
          <T en="Ask" hi="पूछें" />
        </span>
      </button>
    </nav>
  )
}
