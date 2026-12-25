import type { Metadata } from 'next'
import Link from 'next/link'
import { waLink } from '@/content/catalog'
import { SiteHeader } from '@/components/SiteHeader'
import { VoiceDemo } from '@/components/demos/voice/VoiceDemo'
import { LiveCall, liveAvailable } from '@/components/demos/voice-live'
import s from '@/components/demos/voice/voice.module.css'

export const metadata: Metadata = {
  title: 'Hear a voice agent take a call',
  description:
    'Press play and hear a voice agent answer the phone for a made-up restaurant: it takes a table booking in English or Hinglish, and passes the caller to a person when it does not know. A scripted demo read by your browser' +
    (liveAvailable ? ', and a live call you can make yourself.' : '.'),
  alternates: { canonical: '/demos/voice/' },
}

const does = [
  {
    big: 'Missed calls, answered.',
    line: 'It picks up on the first ring, even when you are busy with a customer or the shop is shut.',
    icon: <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z" />,
  },
  {
    big: 'Bookings, at any hour.',
    line: 'It asks for the name, the day and the time, writes them down and sends the confirmation.',
    icon: (
      <>
        <rect x="3.5" y="5" width="17" height="15" rx="2" />
        <path d="M3.5 10h17M8 3v4M16 3v4m-7 8 2.2 2.2L15.5 13" />
      </>
    ),
  },
  {
    big: 'Unsure? A person takes over.',
    line: 'It does not guess. It passes the caller to you with the details already noted.',
    icon: (
      <>
        <circle cx="8" cy="8" r="3.2" />
        <path d="M2.5 19a5.5 5.5 0 0 1 11 0M14 9h7m0 0-3-3m3 3-3 3" />
      </>
    ),
  },
]

export default function VoiceDemoPage() {
  return (
    <>
      <SiteHeader current="/demos/voice/" />
      <main id="main" className={s.main} data-dusk>
        <VoiceDemo />

        {/* The real call: shown only when the build has NEXT_PUBLIC_VOICE_LIVE=1 and the token function is set up. */}
        {liveAvailable && <LiveCall />}

        <section className={s.does} aria-labelledby="does-h">
          <div className="wrap">
            <h2 id="does-h" className={s.doesH}>
              What this does for a business
            </h2>
            <ul className={s.doesList}>
              {does.map((d, i) => (
                <li key={d.big} className={s.doesItem}>
                  <span className={s.doesNo} aria-hidden="true">
                    0{i + 1}
                  </span>
                  <span className={s.doesIcon} aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                      {d.icon}
                    </svg>
                  </span>
                  <span className={s.doesText}>
                    <b>{d.big}</b>
                    <span>{d.line}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className={s.cta} aria-labelledby="cta-h">
          <div className={`wrap ${s.ctaIn}`}>
            <h2 id="cta-h" className={s.ctaH}>
              Want this on <span>your number?</span>
            </h2>
            <p className={s.ctaP}>Tell us what your callers ask most. We will set up an agent that answers in your words.</p>
            <div className={s.ctaBtns}>
              <a className="btn" href={waLink()} target="_blank" rel="noopener noreferrer">
                Message us on WhatsApp
              </a>
              <Link className="btn btn--line" href="/">
                Back to the main site
              </Link>
            </div>
          </div>
        </section>
      </main>
    </>
  )
}
