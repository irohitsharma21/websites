import type { CSSProperties } from 'react'
import { preload } from 'react-dom'
import Link from 'next/link'
import { facts, problems } from '@/content/data'
import { T, TL } from '@/components/T'
import { ArrowRight, Check, IconAlert, ProblemIcon } from '@/components/Icons'
import { HeroStage } from '@/components/HeroStage'
import { DayLine } from '@/components/DayLine'
import { DeptTiles } from '@/components/DeptTiles'
import { RouteWalk } from '@/components/RouteWalk'
import h from '@/components/hero.module.css'
import s from './home.module.css'

const PROMISES = [
  { en: 'At least 15 minutes with the doctor on a first visit.', hi: 'पहली बार दिखाने पर डॉक्टर के साथ कम से कम 15 मिनट।' },
  { en: 'Explained in Hindi or English. Medicine timings written clearly.', hi: 'हिंदी या अंग्रेज़ी में समझाया जाता है। दवा का समय साफ़ लिखा मिलता है।' },
  { en: 'The fee is shown before you book. One follow-up in 7 days is included.', hi: 'फ़ीस बुकिंग से पहले दिखती है। 7 दिन में एक बार दोबारा दिखाना शामिल है।' },
  { en: 'No steps at the door. A wheelchair is waiting.', hi: 'दरवाज़े पर कोई सीढ़ी नहीं। व्हीलचेयर तैयार रहती है।' },
]
const HI_PARTS = ['त', 'स', 'ल्ली']

export default function Home() {
  preload('/still.avif', { as: 'image', type: 'image/avif', fetchPriority: 'high' })
  return (
    <>
      <section className={h.poster} aria-labelledby="ask-h">
        <div className={h.inner}>
          <div className={h.words} aria-hidden>
            <p className={h.wordEn} lang="en">
              {'Tasalli'.split('').map((c, i) => (
                <span key={i} style={{ '--i': i } as CSSProperties}>
                  {c}
                </span>
              ))}
            </p>
            <p className={h.wordHi} lang="hi">
              {HI_PARTS.map((c, i) => (
                <span key={i} style={{ '--i': i * 2 } as CSSProperties}>
                  {c}
                </span>
              ))}
            </p>
          </div>

          <HeroStage
            still={
              <picture>
                <source type="image/avif" srcSet="/still.avif" />
                <img src="/still.webp" alt="" width={677} height={547} decoding="async" fetchPriority="high" />
              </picture>
            }
          />

          <div className={h.ask}>
            <h1 id="ask-h">
              <T en="What is troubling you today?" hi="आज क्या तकलीफ़ है?" />
            </h1>
            <ul className={h.tiles}>
              {problems.map((p) => (
                <li key={p.id}>
                  <Link href={`/book/?p=${p.id}`} prefetch={false} className={h.tile}>
                    <span className={h.tileIcon}>
                      <ProblemIcon id={p.id} />
                    </span>
                    <span>
                      <TL t={p.label} />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
            <div className={h.under}>
              <Link href="/book/">
                <T en="Something else? See all departments" hi="कुछ और है? सभी विभाग देखें" />
              </Link>
              <p className={h.meaning}>
                <T
                  en="Tasalli means reassurance: a doctor who listens to everything and does not hurry."
                  hi="तसल्ली यानी इत्मीनान: ऐसा डॉक्टर जो पूरी बात सुने और जल्दबाज़ी न करे।"
                />
              </p>
            </div>
          </div>
        </div>
      </section>

      <DayLine />

      <section className={`wrap ${s.section}`} aria-labelledby="dept-h">
        <h2 id="dept-h" className={s.big}>
          <T en="Seven departments. Tap one to open it." hi="सात विभाग। खोलने के लिए किसी एक को दबाएँ।" />
        </h2>
        <DeptTiles />
      </section>

      <section className={s.promiseBand} aria-labelledby="promise-h">
        <div className={`wrap ${s.promise}`}>
          <h2 id="promise-h" className={s.quote}>
            <T en="Tasalli means ease, not hurry." hi="तसल्ली यानी इत्मीनान, जल्दबाज़ी नहीं।" />
          </h2>
          <ul className={s.promises}>
            {PROMISES.map((p) => (
              <li key={p.en}>
                <span className={s.tick}>
                  <Check />
                </span>
                <span>
                  <T en={p.en} hi={p.hi} />
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <RouteWalk />

      <section className={`wrap ${s.section}`} aria-labelledby="em-h">
        <div className={s.emergency}>
          <span className={s.emIcon}>
            <IconAlert />
          </span>
          <div>
            <h2 id="em-h">
              <T en="This clinic has no emergency department" hi="इस क्लिनिक में इमरजेंसी विभाग नहीं है" />
            </h2>
            <p>
              <TL t={facts.emergency} />
            </p>
            <p className={s.more}>
              <Link href="/visit/" className="btn btnPlain">
                <T en="Tests, reports and payment" hi="जाँच, रिपोर्ट और भुगतान" />
                <ArrowRight />
              </Link>
            </p>
          </div>
        </div>
      </section>
    </>
  )
}
