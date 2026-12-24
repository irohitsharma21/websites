import type { CSSProperties } from 'react'
import Link from 'next/link'
import { formatINR } from '@rohit/kit/inr'
import { departments, doctors, doctorsIn, deptById } from '@/content/data'
import { DAY_NAMES, rangeText, scheduleLines, WEEK_ORDER } from '@/lib/slots'
import { T, TL } from '@/components/T'
import { ArrowRight } from '@/components/Icons'
import { Obj } from '@/components/Obj'
import { DEPT_LOOK } from '@/content/look'
import p from '../inner.module.css'

export const metadata = {
  title: 'Doctors and OPD days',
  description: 'Every doctor at Tasalli Clinic by department, with OPD days, timings and consultation fee.',
}

export default function DoctorsPage() {
  return (
    <div className={`wrap ${p.page}`}>
      <header className={p.pageHead}>
        <h1>
          <T en="Doctors and OPD days" hi="डॉक्टर और ओपीडी के दिन" />
        </h1>
        <p>
          <T
            en="Eight practitioners in seven departments. Each one sits on fixed days, so you can plan your visit."
            hi="सात विभागों में आठ डॉक्टर और थेरेपिस्ट। हर एक के बैठने के दिन तय हैं, ताकि आप पहले से तैयारी कर सकें।"
          />
        </p>
        <Obj id="parade" sizes="(min-width: 1400px) 78rem, 100vw" className={p.parade} priority />
      </header>

      {departments.map((d) => (
        <section key={d.id} className={p.dept} style={{ '--c': DEPT_LOOK[d.id].color } as CSSProperties} aria-labelledby={`d-${d.id}`}>
          <div className={p.deptHead}>
            <Obj id={d.id} sizes="(min-width: 1000px) 19rem, 42vw" className={p.deptArt} />
            <h2 id={`d-${d.id}`}>
              <TL t={d.name} />
            </h2>
            <p>
              <TL t={d.covers} />
            </p>
            <p className={p.deptFee}>
              <T en="Consultation" hi="परामर्श" /> <strong className="num">{formatINR(d.fee)}</strong>
              {d.feeNote && (
                <span>
                  <TL t={d.feeNote} />
                </span>
              )}
            </p>
          </div>
          <ul className={p.docs}>
            {doctorsIn(d.id).map((doc) => (
              <li key={doc.id} className={p.doc}>
                <span className={p.mono} aria-hidden>
                  {doc.initials}
                </span>
                <div className={p.docMain}>
                  <h3>
                    <TL t={doc.name} />
                  </h3>
                  <p>
                    <TL t={doc.role} />, <TL t={doc.quals} />
                  </p>
                  <p className={p.meta}>
                    <T en={`${doc.years} years of practice`} hi={`${doc.years} साल का अनुभव`} />
                    <span aria-hidden> · </span>
                    <T en="Speaks" hi="भाषाएँ:" /> <TL t={doc.speaks} />
                  </p>
                </div>
                <ul className={p.sched}>
                  {scheduleLines(doc).map((ln) => (
                    <li key={ln.days.en + ln.time.en}>
                      <span>
                        <TL t={ln.days} />
                      </span>
                      <span className="num">
                        <TL t={ln.time} />
                      </span>
                    </li>
                  ))}
                  <li className={p.week} aria-hidden>
                    {WEEK_ORDER.map((day, i) => (
                      <span key={day} data-on={doc.sessions[day]?.length ? true : undefined}>
                        <T en={DAY_NAMES[i].en.slice(0, 1)} hi={DAY_NAMES[i].hi} />
                      </span>
                    ))}
                  </li>
                </ul>
                <Link href={`/book/?doc=${doc.id}`} prefetch={false} className={`btn btnPrimary ${p.docBook}`}>
                  <T en="See free times" hi="खाली समय देखें" />
                  <ArrowRight />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}

      <section className={p.tableWrap} aria-labelledby="tt-h">
        <h2 id="tt-h">
          <T en="The week at a glance" hi="पूरे हफ़्ते की ओपीडी" />
        </h2>
        <table className={p.table}>
          <thead>
            <tr>
              <th scope="col">
                <T en="Doctor" hi="डॉक्टर" />
              </th>
              {DAY_NAMES.map((n) => (
                <th key={n.en} scope="col">
                  <TL t={n} />
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {doctors.map((doc) => (
              <tr key={doc.id}>
                <th scope="row">
                  <TL t={doc.name} />
                  <span>
                    <TL t={deptById(doc.dept)!.name} />
                  </span>
                </th>
                {WEEK_ORDER.map((day) => {
                  const ses = doc.sessions[day] ?? []
                  return (
                    <td key={day} className={ses.length ? undefined : p.off}>
                      {ses.length ? (
                        ses.map(([a, b]) => (
                          <span key={a} className="num">
                            <TL t={rangeText(a, b)} />
                          </span>
                        ))
                      ) : (
                        <>
                          <span aria-hidden>–</span>
                          <span className="vh">
                            <T en="No OPD" hi="ओपीडी नहीं" />
                          </span>
                        </>
                      )}
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  )
}
