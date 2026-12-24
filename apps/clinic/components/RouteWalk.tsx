// The way to the clinic as a drawing: metro, the road, an auto on its way, the door without a step.
// Not a map to scale, and it says so.
import Link from 'next/link'
import { clinic, facts } from '@/content/data'
import { T, TL } from './T'
import { ArrowRight } from './Icons'
import s from './route.module.css'

const ROAD = 'M96 318 C 190 318 200 210 300 214 S 420 330 520 322 S 610 180 706 172'

export function RouteWalk() {
  return (
    <section className={s.band} aria-labelledby="route-h">
      <div className={`wrap ${s.in}`}>
        <div className={s.copy}>
          <h2 id="route-h" className={s.h}>
            <T en="From Vaishali metro, 10 to 15 minutes." hi="वैशाली मेट्रो से 10–15 मिनट।" />
          </h2>
          <p className={s.addr}>
            <TL t={clinic.address} />
          </p>
        </div>

        <div className={s.map}>
          <svg viewBox="0 0 800 440" className={s.svg} role="img" aria-labelledby="route-t">
            <title id="route-t">Drawing of the way from Vaishali metro station to the clinic. Not to scale.</title>
            {/* sun and far blocks */}
            <circle cx="566" cy="66" r="44" fill="#FFC93C" className={s.sunny} />
            <g fill="#0A5A52">
              <rect x="40" y="96" width="70" height="120" rx="6" />
              <rect x="122" y="60" width="54" height="156" rx="6" />
              <rect x="392" y="74" width="62" height="96" rx="6" />
              <rect x="466" y="40" width="48" height="130" rx="6" />
              <rect x="250" y="330" width="70" height="90" rx="6" />
              <rect x="600" y="300" width="58" height="110" rx="6" />
            </g>
            <g fill="#FFE9A8" opacity="0.85">
              <rect x="54" y="112" width="12" height="14" rx="2" />
              <rect x="78" y="112" width="12" height="14" rx="2" />
              <rect x="54" y="142" width="12" height="14" rx="2" />
              <rect x="136" y="78" width="10" height="14" rx="2" />
              <rect x="152" y="110" width="10" height="14" rx="2" />
              <rect x="406" y="92" width="12" height="14" rx="2" />
              <rect x="478" y="60" width="10" height="14" rx="2" />
              <rect x="478" y="92" width="10" height="14" rx="2" />
              <rect x="264" y="348" width="12" height="14" rx="2" />
              <rect x="614" y="320" width="12" height="14" rx="2" />
            </g>
            {/* trees */}
            <g fill="#7BE0A8">
              <circle cx="214" cy="150" r="22" />
              <circle cx="350" cy="300" r="26" />
              <circle cx="560" cy="250" r="20" />
              <circle cx="440" cy="250" r="16" />
              <circle cx="150" cy="390" r="24" />
            </g>
            {/* metro line */}
            <path d="M-10 396 H 150" stroke="#3FA9FF" strokeWidth="14" strokeLinecap="round" />
            <path d="M-10 396 H 150" stroke="#0B2440" strokeWidth="3" strokeDasharray="4 14" />
            <rect x="52" y="336" width="92" height="50" rx="10" fill="#fff" />
            <circle cx="98" cy="361" r="15" fill="#3FA9FF" />
            <path d="M90 367v-12l8 8 8-8v12" fill="none" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
            {/* road */}
            <path d={ROAD} fill="none" stroke="#0B2440" strokeWidth="40" strokeLinecap="round" />
            <path d={ROAD} fill="none" stroke="#FFE9A8" strokeWidth="4" strokeLinecap="round" strokeDasharray="16 18" className={s.dash} pathLength={1000} />
            {/* clinic */}
            <g>
              <rect x="640" y="92" width="134" height="92" rx="12" fill="#FFF6E9" />
              <rect x="640" y="92" width="134" height="26" rx="12" fill="#F95D3B" />
              <rect x="640" y="106" width="134" height="12" fill="#F95D3B" />
              <rect x="690" y="134" width="34" height="50" rx="5" fill="#0B2440" />
              <rect x="652" y="132" width="26" height="22" rx="4" fill="#8FD3FF" />
              <rect x="736" y="132" width="26" height="22" rx="4" fill="#8FD3FF" />
              <path d="M690 184h-34l34 0z" fill="#0B2440" />
              <path d="M650 184 L690 184 L690 176 Z" fill="#FFC93C" />
            </g>
            {/* the auto on its way */}
            <g className={s.auto}>
              <g transform="translate(-30 -40)">
                <path d="M6 30 Q6 8 30 8 H44 Q56 8 58 24 V30 Z" fill="#FFC93C" />
                <path d="M6 16 Q10 4 30 4 H44 Q54 4 57 14 Z" fill="#0B2440" />
                <rect x="20" y="13" width="16" height="11" rx="2" fill="#0E6B62" />
                <rect x="4" y="28" width="56" height="6" rx="3" fill="#0B2440" />
                <circle cx="16" cy="36" r="6" fill="#0B2440" />
                <circle cx="48" cy="36" r="6" fill="#0B2440" />
                <circle cx="16" cy="36" r="2" fill="#fff" />
                <circle cx="48" cy="36" r="2" fill="#fff" />
              </g>
            </g>
          </svg>
          <span className={`${s.pin} ${s.pinMetro}`}>
            <T en="Vaishali metro" hi="वैशाली मेट्रो" />
          </span>
          <span className={`${s.pin} ${s.pinClinic}`}>
            <T en="Tasalli Clinic" hi="तसल्ली क्लिनिक" />
          </span>
          <span className={s.scale}>
            <T en="A drawing, not to scale" hi="सिर्फ़ एक चित्र, नाप के हिसाब से नहीं" />
          </span>
        </div>

        <ul className={s.facts}>
          <li>
            <strong>
              <T en="By auto or e-rickshaw" hi="ऑटो या ई-रिक्शा से" />
            </strong>
            <TL t={facts.reach} />
          </li>
          <li>
            <strong>
              <T en="Parking" hi="पार्किंग" />
            </strong>
            <TL t={facts.parking} />
          </li>
          <li>
            <strong>
              <T en="No steps" hi="कोई सीढ़ी नहीं" />
            </strong>
            <TL t={facts.access} />
          </li>
        </ul>
        <p>
          <Link href="/visit/" className={s.go}>
            <T en="Timings, tests and payment" hi="समय, जाँच और भुगतान" />
            <ArrowRight />
          </Link>
        </p>
      </div>
    </section>
  )
}
