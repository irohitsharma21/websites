import Link from 'next/link'
import { formatINR } from '@rohit/kit/inr'
import { clinic, departments, doctorsIn, facts, problems } from '@/content/data'
import { T, TL } from '@/components/T'
import { ArrowRight, Check, IconAlert, ProblemIcon } from '@/components/Icons'
import s from './home.module.css'

const PROMISES = [
  { en: 'At least 15 minutes with the doctor on a first visit.', hi: 'पहली बार दिखाने पर डॉक्टर के साथ कम से कम 15 मिनट।' },
  {
    en: 'The doctor explains in Hindi or English and writes medicine timings clearly.',
    hi: 'डॉक्टर हिंदी या अंग्रेज़ी में समझाते हैं और दवा का समय साफ़ लिखकर देते हैं।',
  },
  {
    en: 'You see the fee before you book. One follow-up within 7 days is included.',
    hi: 'फ़ीस बुकिंग से पहले दिखती है। 7 दिन के अंदर एक बार दोबारा दिखाना उसी फ़ीस में।',
  },
  {
    en: 'No steps at the entrance, a wheelchair at the door, and seats near every room.',
    hi: 'प्रवेश पर कोई सीढ़ी नहीं, दरवाज़े पर व्हीलचेयर और हर कमरे के पास बैठने की जगह।',
  },
]

export default function Home() {
  return (
    <>
      <section className={`wrap ${s.first}`} aria-labelledby="ask-h">
        <div className={s.ask}>
          <h1 id="ask-h">
            <T en="What is the trouble today?" hi="आज क्या तकलीफ़ है?" />
          </h1>
          <p className={s.lead}>
            <T
              en="Choose the closest one. You will see the right doctor, the fee and the next free time."
              hi="जो सबसे मिलती-जुलती हो, उसे चुनें। सही डॉक्टर, फ़ीस और अगला खाली समय दिख जाएगा।"
            />
          </p>
        </div>

        <div className={s.pick}>
          <ul className={s.tiles}>
            {problems.map((p) => (
              <li key={p.id}>
                <Link href={`/book/?p=${p.id}`} prefetch={false} className={s.tile}>
                  <span className={s.tileIcon}>
                    <ProblemIcon id={p.id} />
                  </span>
                  <span className={s.tileText}>
                    <TL t={p.label} />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <p className={s.other}>
            <Link href="/book/">
              <T en="Something else? See all departments" hi="कुछ और है? सभी विभाग देखें" />
            </Link>
          </p>
        </div>

        <dl className={s.quick}>
          <div>
            <dt>
              <T en="Open" hi="खुला" />
            </dt>
            {clinic.hours.map((h) => (
              <dd key={h.days.en}>
                <TL t={h.days} />, <span className="num"><TL t={h.time} /></span>
              </dd>
            ))}
          </div>
          <div>
            <dt>
              <T en="Front desk" hi="फ़्रंट डेस्क" />
            </dt>
            <dd className={s.phone}>
              <span className="num">{clinic.phone}</span>
            </dd>
          </div>
          <div className={s.quickAlert}>
            <dt>
              <T en="Emergency" hi="इमरजेंसी" />
            </dt>
            <dd>
              <T
                en="We have no emergency department. Call 112, or go to the nearest hospital."
                hi="यहाँ इमरजेंसी विभाग नहीं है। 112 पर फ़ोन करें या सबसे पास के अस्पताल जाएँ।"
              />
            </dd>
          </div>
        </dl>
      </section>

      <section className={`wrap ${s.section}`} aria-labelledby="dept-h">
        <div className={s.sectionHead}>
          <h2 id="dept-h">
            <T en="Departments and consultation fees" hi="विभाग और परामर्श फ़ीस" />
          </h2>
          <p>
            <TL t={facts.followUp} />
          </p>
        </div>
        <ul className={s.depts}>
          {departments.map((d) => (
            <li key={d.id}>
              <Link href={`/book/?dept=${d.id}`} prefetch={false} className={s.dept}>
                <span className={s.deptName}>
                  <TL t={d.name} />
                </span>
                <span className={s.deptCovers}>
                  <TL t={d.covers} />
                  <span className={s.deptDocs}>
                    {doctorsIn(d.id).map((doc, i) => (
                      <span key={doc.id}>
                        {i > 0 ? ' · ' : ''}
                        <TL t={doc.name} />
                      </span>
                    ))}
                  </span>
                </span>
                <span className={`${s.deptFee} num`}>{formatINR(d.fee)}</span>
                <span className={s.deptGo}>
                  <T en="See times" hi="समय देखें" />
                  <ArrowRight />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className={s.band} aria-labelledby="promise-h">
        <div className={`wrap ${s.promise}`}>
          <div>
            <h2 id="promise-h" className={s.quote}>
              <T en="“Doctor ne tasalli se dekha.”" hi="“डॉक्टर ने तसल्ली से देखा।”" />
            </h2>
            <p className={s.quoteText}>
              <T
                en="That is what people here say about a doctor who listens to everything and does not hurry. Tasalli means reassurance. It is how this clinic is run."
                hi="अच्छे डॉक्टर के लिए लोग यही कहते हैं: पूरी बात सुनी, कोई जल्दबाज़ी नहीं की। तसल्ली यानी इत्मीनान और भरोसा। यह क्लिनिक इसी तरह चलता है।"
              />
            </p>
          </div>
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

      <section className={`wrap ${s.section}`} aria-labelledby="know-h">
        <div className={s.sectionHead}>
          <h2 id="know-h">
            <T en="Tests, reports and payment" hi="जाँच, रिपोर्ट और भुगतान" />
          </h2>
        </div>
        <dl className={s.rows}>
          <div>
            <dt>
              <T en="Tests at the clinic" hi="क्लिनिक में जाँच" />
            </dt>
            <dd>
              <TL t={facts.tests} /> <TL t={facts.sampleTime} />
            </dd>
          </div>
          <div>
            <dt>
              <T en="Sample collection at home" hi="घर से सैंपल" />
            </dt>
            <dd>
              <TL t={facts.homeCollection} />
            </dd>
          </div>
          <div>
            <dt>
              <T en="Reports" hi="रिपोर्ट" />
            </dt>
            <dd>
              <TL t={facts.reports} />
            </dd>
          </div>
          <div>
            <dt>
              <T en="Payment" hi="भुगतान" />
            </dt>
            <dd>
              <TL t={facts.payment} />
            </dd>
          </div>
        </dl>
        <p className={s.more}>
          <Link href="/visit/" className="btn btnPlain">
            <T en="Timings, directions and parking" hi="समय, रास्ता और पार्किंग" />
            <ArrowRight />
          </Link>
        </p>
      </section>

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
          </div>
        </div>
      </section>
    </>
  )
}
