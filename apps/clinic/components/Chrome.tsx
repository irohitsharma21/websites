import type { ReactNode } from 'react'
import Link from 'next/link'
import { conceptLink } from '@rohit/kit/concept'
import { clinic } from '@/content/data'
import { SLUG } from '@/site'
import { T, TL } from './T'
import { Mark } from './Icons'
import { LangSwitch, TextSize, TopNav, BottomBar } from './ChromeClient'
import { AssistantHost } from './AssistantHost'
import s from './chrome.module.css'

export function Shell({ children }: { children: ReactNode }) {
  const concept = conceptLink(SLUG)
  return (
    <>
      <a className="skip" href="#main">
        <T en="Skip to the main content" hi="सीधे मुख्य हिस्से पर जाएँ" />
      </a>
      <header className={s.header}>
        <div className={`${s.strip} onDark`}>
          <div className={`wrap ${s.stripIn}`}>
            <p className={s.stripInfo}>
              <T en="Front desk" hi="फ़्रंट डेस्क" /> <span className="num">{clinic.phone}</span>
              <span className={s.stripDot} aria-hidden>
                ·
              </span>
              <TL t={clinic.deskHours} />
            </p>
            <TextSize />
            <LangSwitch />
          </div>
        </div>
        <div className={`wrap ${s.bar}`}>
          <Link href="/" className={s.brand}>
            <Mark size={40} />
            <span className={s.brandText}>
              <span className={s.brandName}>
                <TL t={clinic.name} />
              </span>
              <span className={s.brandSub}>
                <TL t={clinic.locality} />
              </span>
            </span>
          </Link>
          <TopNav />
        </div>
      </header>

      <main id="main" tabIndex={-1} className={s.main}>
        {children}
      </main>

      <footer className={s.footer}>
        <div className={`wrap ${s.footGrid}`}>
          <div>
            <p className={s.footName}>
              <TL t={clinic.name} />
            </p>
            <p>
              <TL t={clinic.kind} />
              <br />
              <TL t={clinic.address} />
            </p>
            <p className={s.footPhone}>
              <T en="Front desk" hi="फ़्रंट डेस्क" />: <span className="num">{clinic.phone}</span>
            </p>
          </div>
          <div>
            <h2 className={s.footHead}>
              <T en="Open" hi="खुलने का समय" />
            </h2>
            <ul className={s.footList}>
              {clinic.hours.map((h) => (
                <li key={h.days.en}>
                  <TL t={h.days} />
                  <br />
                  <span className="num">
                    <TL t={h.time} />
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <nav aria-label="Footer">
            <h2 className={s.footHead}>
              <T en="On this website" hi="इस वेबसाइट पर" />
            </h2>
            <ul className={s.footLinks}>
              <li>
                <Link href="/book/">
                  <T en="Find a doctor and book a time" hi="डॉक्टर खोजें और समय बुक करें" />
                </Link>
              </li>
              <li>
                <Link href="/doctors/">
                  <T en="Doctors and OPD days" hi="डॉक्टर और ओपीडी के दिन" />
                </Link>
              </li>
              <li>
                <Link href="/visit/">
                  <T en="Timings, directions and reports" hi="समय, रास्ता और रिपोर्ट" />
                </Link>
              </li>
            </ul>
          </nav>
        </div>
        <div className="wrap">
          <div className={s.footNote}>
          <p className={s.emergencyLine}>
            <T
              en="No emergency department here. In an emergency call 112, or 108 for an ambulance."
              hi="यहाँ इमरजेंसी विभाग नहीं है। इमरजेंसी में 112 पर, या एम्बुलेंस के लिए 108 पर फ़ोन करें।"
            />
          </p>
          <p className={s.concept}>
            <a href={concept.href} title={concept.title} lang="en">
              {concept.label}
            </a>
            <span>
              <T
                en={concept.disclosure}
                hi="यह एक कॉन्सेप्ट वेबसाइट है। यह क्लिनिक काल्पनिक है और इस साइट के फ़ॉर्म डेमो हैं, जो कहीं कुछ नहीं भेजते।"
              />
            </span>
          </p>
          </div>
        </div>
      </footer>

      <BottomBar />
      <AssistantHost />
    </>
  )
}
