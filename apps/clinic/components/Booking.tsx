'use client'
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { all, rules, useDemoForm } from '@rohit/kit/form'
import { formatINR } from '@rohit/kit/inr'
import { clinic, departments, deptById, docById, doctorsIn, facts, problemById, problems, type Doctor } from '@/content/data'
import { addDays, dateText, dayMonth, dayWord, freeSlots, fromIso, iso, nextFree, period, scheduleLines, sitsOn, timeLabel, timeText } from '@/lib/slots'
import { T, TL } from './T'
import { ArrowLeft, ArrowRight, Check, ProblemIcon } from './Icons'
import s from './booking.module.css'

type Step = 1 | 2 | 3 | 4 | 5

const STEP_NAMES = [
  { en: 'Your problem', hi: 'आपकी तकलीफ़' },
  { en: 'Doctor', hi: 'डॉक्टर' },
  { en: 'Day and time', hi: 'दिन और समय' },
  { en: 'Your details', hi: 'आपकी जानकारी' },
]
const ERR: Record<string, { en: string; hi: string }> = {
  name: { en: 'Please write the patient’s name.', hi: 'मरीज़ का नाम लिखें।' },
  phone: { en: 'Please write a 10-digit mobile number.', hi: '10 अंकों का मोबाइल नंबर लिखें।' },
  age: { en: 'Age should be a number from 0 to 110.', hi: 'उम्र 0 से 110 के बीच की संख्या लिखें।' },
}
const PERIODS = [
  { id: 'morning', en: 'Morning', hi: 'सुबह' },
  { id: 'afternoon', en: 'Afternoon', hi: 'दोपहर' },
  { id: 'evening', en: 'Evening', hi: 'शाम' },
] as const

const INITIAL = { name: '', phone: '', age: '', visit: 'first', note: '' }
const VALIDATORS = {
  name: all(rules.required('name'), rules.minLength(2, 'name')),
  phone: all(rules.required('phone'), rules.phoneIN('phone')),
  age: rules.number({ min: 0, max: 110, integer: true }, 'age'),
}

function norm(q: string) {
  return q.toLowerCase().trim()
}

export function Booking() {
  const [step, setStep] = useState<Step>(1)
  const [problem, setProblem] = useState<string | null>(null)
  const [dept, setDept] = useState<string | null>(null)
  const [docId, setDocId] = useState<string | null>(null)
  const [dateIso, setDateIso] = useState<string | null>(null)
  const [time, setTime] = useState<number | null>(null)
  const [now, setNow] = useState<Date | null>(null)
  const [query, setQuery] = useState('')
  const [ready, setReady] = useState(false)
  const headRef = useRef<HTMLHeadingElement>(null)
  const topRef = useRef<HTMLDivElement>(null)
  const moved = useRef(false)

  const form = useDemoForm({
    initial: INITIAL,
    validators: VALIDATORS,
    delay: 700,
    onSuccess: () => go(5),
  })

  // Deep links from the home page and the assistant: ?p=fever, ?dept=skin, ?doc=kohli
  // Runs before paint, so a deep link never shows step 1 first.
  useLayoutEffect(() => {
    const t = new Date()
    setNow(t)
    const q = new URLSearchParams(window.location.search)
    const p = problemById(q.get('p') ?? '')
    const d = deptById(q.get('dept') ?? '')
    const doc = docById(q.get('doc') ?? '')
    if (doc) {
      setDept(doc.dept)
      setDocId(doc.id)
      const nf = nextFree(doc, t)
      setDateIso(nf ? iso(nf.date) : null)
      setStep(3)
    } else if (p) {
      setProblem(p.id)
      setDept(p.dept)
      setStep(2)
    } else if (d) {
      setDept(d.id)
      setStep(2)
    }
    setReady(true)
    const root = document.documentElement
    if (doc || p || d) root.dataset.deep = '1'
    else delete root.dataset.deep
    return () => {
      delete root.dataset.deep
    }
  }, [])

  // Moving between steps: put the reader (and the screen reader) at the new heading.
  useEffect(() => {
    if (!moved.current) return
    topRef.current?.scrollIntoView({ block: 'start' })
    headRef.current?.focus({ preventScroll: true })
  }, [step])

  function go(n: Step) {
    moved.current = true
    setStep(n)
  }

  const department = dept ? deptById(dept) : undefined
  const doc = docId ? docById(docId) : undefined
  const date = dateIso ? fromIso(dateIso) : null
  const days = useMemo(() => (now ? Array.from({ length: 7 }, (_, i) => addDays(now, i)) : []), [now])
  const slots = useMemo(() => (doc && date && now ? freeSlots(doc, date, now) : []), [doc, date, now])

  const matches = useMemo(() => {
    const q = norm(query)
    if (q.length < 2) return problems
    return problems.filter((p) => p.words.some((w) => q.includes(w) || (q.length >= 3 && w.includes(q))) || norm(p.label.en).includes(q) || p.label.hi.includes(q))
  }, [query])

  function chooseProblem(id: string) {
    const p = problemById(id)
    if (!p) return
    setProblem(p.id)
    setDept(p.dept)
    setDocId(null)
    setTime(null)
    go(2)
  }
  function chooseDept(id: string) {
    setProblem(null)
    setDept(id)
    setDocId(null)
    setTime(null)
    go(2)
  }
  function chooseDoctor(d: Doctor) {
    setDocId(d.id)
    const nf = now ? nextFree(d, now) : null
    setDateIso(nf ? iso(nf.date) : null)
    setTime(null)
    go(3)
  }
  function startAgain() {
    form.reset()
    setProblem(null)
    setDept(null)
    setDocId(null)
    setDateIso(null)
    setTime(null)
    setQuery('')
    go(1)
  }

  const shown = Math.min(step, 4)
  const err = (name: 'name' | 'phone' | 'age') => {
    const key = form.errors[name]
    return key ? (ERR[key] ?? ERR[name]) : null
  }
  const ref = date && time != null ? `TC-${String(date.getDate()).padStart(2, '0')}${String(date.getMonth() + 1).padStart(2, '0')}-${String(Math.floor(time / 60)).padStart(2, '0')}${String(time % 60).padStart(2, '0')}` : ''

  return (
    <div className={`${s.flow} ${ready ? '' : s.pending} ${step === 1 || step === 5 ? s.wide : ''}`} ref={topRef}>
      <div className={s.head}>
        {step < 5 ? (
          <>
            <p className={s.stepLine} aria-live="polite">
              <T en={`Step ${shown} of 4`} hi={`चरण ${shown} / 4`} />
              <span className={s.stepName}>
                <TL t={STEP_NAMES[shown - 1]} />
              </span>
            </p>
            <div className={s.progress} aria-hidden>
              {[1, 2, 3, 4].map((n) => (
                <span key={n} className={n <= shown ? s.progOn : undefined} />
              ))}
            </div>
            {step > 1 && (
              <button type="button" className={s.back} onClick={() => go((step - 1) as Step)}>
                <ArrowLeft />
                <T en="Back" hi="पीछे" />
              </button>
            )}
          </>
        ) : null}
      </div>

      {step > 1 && step < 5 && department && (
        <aside className={s.summary} aria-label="Your appointment so far">
          <h2 className={s.sumTitle}>
            <T en="Your appointment" hi="आपकी अपॉइंटमेंट" />
          </h2>
          <dl>
            <div>
              <dt>
                <T en="For" hi="किसलिए" />
              </dt>
              <dd>
                {problem ? (
                  <>
                    <TL t={problemById(problem)!.label} />
                    <span className={s.sumSub}>
                      <TL t={department.name} />
                    </span>
                  </>
                ) : (
                  <TL t={department.name} />
                )}
              </dd>
              <button type="button" className={s.change} onClick={() => go(1)}>
                <T en="Change" hi="बदलें" />
              </button>
            </div>
            {doc && step > 2 && (
              <div>
                <dt>
                  <T en="Doctor" hi="डॉक्टर" />
                </dt>
                <dd>
                  <TL t={doc.name} />
                  <span className={s.sumSub}>
                    <T en="Fee" hi="फ़ीस" /> <span className="num">{formatINR(department.fee)}</span>
                  </span>
                </dd>
                <button type="button" className={s.change} onClick={() => go(2)}>
                  <T en="Change" hi="बदलें" />
                </button>
              </div>
            )}
            {doc && date && time != null && step > 3 && (
              <div>
                <dt>
                  <T en="When" hi="कब" />
                </dt>
                <dd>
                  <TL t={dateText(date)} />
                  <span className={`${s.sumSub} num`}>
                    <TL t={timeText(time)} />
                  </span>
                </dd>
                <button type="button" className={s.change} onClick={() => go(3)}>
                  <T en="Change" hi="बदलें" />
                </button>
              </div>
            )}
          </dl>
        </aside>
      )}

      <div className={s.body} key={step}>
        {step === 1 && (
          <>
            <h2 ref={headRef} tabIndex={-1}>
              <T en="What is the trouble?" hi="क्या तकलीफ़ है?" />
            </h2>
            <div className={s.search}>
              <label htmlFor="bk-q">
                <T en="Type it in your own words, or choose below" hi="अपने शब्दों में लिखें, या नीचे से चुनें" />
              </label>
              <input
                id="bk-q"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                autoComplete="off"
                enterKeyHint="search"
                aria-describedby="bk-q-hint"
              />
              <p id="bk-q-hint" className={s.hint}>
                <T en="For example: ghutne mein dard, sugar, child vaccine" hi="जैसे: घुटने में दर्द, शुगर, बच्चे का टीका" />
              </p>
            </div>
            {matches.length > 0 ? (
              <ul className={s.tiles}>
                {matches.map((p) => (
                  <li key={p.id}>
                    <button type="button" className={s.tile} onClick={() => chooseProblem(p.id)}>
                      <span className={s.tileIcon}>
                        <ProblemIcon id={p.id} />
                      </span>
                      <span>
                        <TL t={p.label} />
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <div className={s.empty} role="status">
                <p>
                  <T
                    en="We could not match that to a department. Choose “General medicine” below: that doctor will guide you. Or call the front desk."
                    hi="यह किसी विभाग से नहीं मिल पाया। नीचे “जनरल मेडिसिन” चुनें: वे डॉक्टर सही सलाह देंगे। या फ़्रंट डेस्क पर फ़ोन करें।"
                  />
                </p>
                <button type="button" className="btn btnPlain" onClick={() => setQuery('')}>
                  <T en="Show all problems" hi="सभी तकलीफ़ें दिखाएँ" />
                </button>
              </div>
            )}

            <h3 className={s.subHead}>
              <T en="Or choose a department" hi="या विभाग चुनें" />
            </h3>
            <ul className={s.deptList}>
              {departments.map((d) => (
                <li key={d.id}>
                  <button type="button" className={s.deptBtn} onClick={() => chooseDept(d.id)}>
                    <span>
                      <TL t={d.name} />
                    </span>
                    <span className="num">{formatINR(d.fee)}</span>
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}

        {step === 2 && department && (
          <>
            <h2 ref={headRef} tabIndex={-1}>
              <T en="Choose a doctor" hi="डॉक्टर चुनें" />
            </h2>
            <p className={s.intro}>
              <strong>
                <TL t={department.name} />
              </strong>
              <span aria-hidden> · </span>
              <TL t={department.covers} />
            </p>
            <ul className={s.docs}>
              {doctorsIn(department.id).map((d) => {
                const nf = now ? nextFree(d, now) : null
                return (
                  <li key={d.id} className={s.doc}>
                    <span className={s.mono} aria-hidden>
                      {d.initials}
                    </span>
                    <div className={s.docMain}>
                      <h3>
                        <TL t={d.name} />
                      </h3>
                      <p>
                        <TL t={d.role} />, <TL t={d.quals} />
                      </p>
                      <p className={s.docMeta}>
                        <T en={`${d.years} years of practice`} hi={`${d.years} साल का अनुभव`} />
                        <span aria-hidden> · </span>
                        <T en="Speaks" hi="भाषाएँ:" /> <TL t={d.speaks} />
                      </p>
                      <ul className={s.sched}>
                        {scheduleLines(d).map((ln) => (
                          <li key={ln.days.en + ln.time.en}>
                            <span>
                              <TL t={ln.days} />
                            </span>
                            <span className="num">
                              <TL t={ln.time} />
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className={s.docSide}>
                      <p className={s.fee}>
                        <span className="num">{formatINR(department.fee)}</span>
                        {department.feeNote && (
                          <span className={s.feeNote}>
                            <TL t={department.feeNote} />
                          </span>
                        )}
                      </p>
                      {nf && now && (
                        <p className={s.next}>
                          <T en="Next free time" hi="अगला खाली समय" />
                          <strong className="num">
                            <TL t={dayWord(nf.date, now)} />, <TL t={timeText(nf.time)} />
                          </strong>
                        </p>
                      )}
                      <button type="button" className="btn btnPrimary" onClick={() => chooseDoctor(d)}>
                        <T en="Choose a time" hi="समय चुनें" />
                        <ArrowRight />
                      </button>
                    </div>
                  </li>
                )
              })}
            </ul>
          </>
        )}

        {step === 3 && doc && now && (
          <>
            <h2 ref={headRef} tabIndex={-1}>
              <T en="Choose a day and time" hi="दिन और समय चुनें" />
            </h2>
            <p className={s.intro}>
              <strong>
                <TL t={doc.name} />
              </strong>
              <span aria-hidden> · </span>
              <TL t={doc.role} />
            </p>

            <h3 className={s.subHead} id="bk-day">
              <T en="Day" hi="दिन" />
            </h3>
            <div className={s.days} role="group" aria-labelledby="bk-day">
              {days.map((d) => {
                const key = iso(d)
                const sits = sitsOn(doc, d)
                const free = sits ? freeSlots(doc, d, now).length : 0
                return (
                  <button
                    key={key}
                    type="button"
                    className={s.day}
                    aria-pressed={key === dateIso}
                    disabled={free === 0}
                    onClick={() => {
                      setDateIso(key)
                      setTime(null)
                    }}
                  >
                    <span className={s.dayWord}>
                      <TL t={dayWord(d, now)} />
                    </span>
                    <span className={`${s.dayDate} num`}>
                      <TL t={dayMonth(d)} />
                    </span>
                    {free === 0 && <span className={s.dayOff}>{sits ? <T en="Full" hi="भरा हुआ" /> : <T en="No OPD" hi="ओपीडी नहीं" />}</span>}
                  </button>
                )
              })}
            </div>

            {date && slots.length > 0 ? (
              <>
                <h3 className={s.subHead}>
                  <T en="Free times on" hi="खाली समय:" /> <TL t={dateText(date)} />
                </h3>
                {PERIODS.map((p) => {
                  const list = slots.filter((m) => period(m) === p.id)
                  if (!list.length) return null
                  return (
                    <div key={p.id} className={s.period} role="group" aria-label={p.en}>
                      <p className={s.periodName}>
                        <T en={p.en} hi={p.hi} />
                      </p>
                      <div className={s.times}>
                        {list.map((m) => (
                          <button key={m} type="button" className={`${s.time} num`} aria-pressed={m === time} onClick={() => setTime(m)}>
                            <TL t={timeLabel(m)} />
                          </button>
                        ))}
                      </div>
                    </div>
                  )
                })}
                <p className={s.hint}>
                  <T en="Times that are already booked are not shown." hi="जो समय पहले से बुक हैं, वे यहाँ नहीं दिखते।" />
                </p>
              </>
            ) : (
              <div className={s.empty} role="status">
                <p>
                  <T en="No free time is left on this day. Please choose another day above." hi="इस दिन कोई समय खाली नहीं है। ऊपर से कोई और दिन चुनें।" />
                </p>
              </div>
            )}

            <div className={`${s.actions} ${s.stick}`}>
              <button type="button" className="btn btnPrimary" disabled={time == null || !date} onClick={() => go(4)}>
                {time != null && date ? (
                  <>
                    <T en="Continue with" hi="आगे बढ़ें:" />{' '}
                    <span className="num">
                      <TL t={timeText(time)} />
                    </span>
                  </>
                ) : (
                  <T en="Choose a time to continue" hi="आगे बढ़ने के लिए समय चुनें" />
                )}
                <ArrowRight />
              </button>
            </div>
          </>
        )}

        {step === 4 && doc && department && date && time != null && (
          <>
            <h2 ref={headRef} tabIndex={-1}>
              <T en="Who is the patient?" hi="मरीज़ कौन है?" />
            </h2>
            <form ref={form.formRef} onSubmit={form.submit} noValidate className={s.form}>
              <div className={s.field}>
                <label htmlFor="bk-name">
                  <T en="Patient’s full name" hi="मरीज़ का पूरा नाम" />
                </label>
                <input {...form.field('name', 'bk')} type="text" autoComplete="name" required />
                {err('name') && (
                  <p id="bk-name-error" className={s.err}>
                    <TL t={err('name')!} />
                  </p>
                )}
              </div>
              <div className={s.field}>
                <label htmlFor="bk-phone">
                  <T en="Mobile number" hi="मोबाइल नंबर" />
                </label>
                <input {...form.field('phone', 'bk')} type="tel" inputMode="numeric" autoComplete="tel-national" maxLength={14} required />
                <p className={s.hint}>
                  <T en="10 digits. The front desk calls this number if the doctor is delayed." hi="10 अंक। डॉक्टर को देर हो तो फ़्रंट डेस्क इसी नंबर पर फ़ोन करता है।" />
                </p>
                {err('phone') && (
                  <p id="bk-phone-error" className={s.err}>
                    <TL t={err('phone')!} />
                  </p>
                )}
              </div>
              <div className={`${s.field} ${s.fieldShort}`}>
                <label htmlFor="bk-age">
                  <T en="Age in years (optional)" hi="उम्र, साल में (ज़रूरी नहीं)" />
                </label>
                <input {...form.field('age', 'bk')} type="text" inputMode="numeric" maxLength={3} />
                {err('age') && (
                  <p id="bk-age-error" className={s.err}>
                    <TL t={err('age')!} />
                  </p>
                )}
              </div>
              <fieldset className={s.choice}>
                <legend>
                  <T en="Is this the first visit to this doctor?" hi="क्या इन डॉक्टर को पहली बार दिखा रहे हैं?" />
                </legend>
                <label>
                  <input type="radio" name="visit" value="first" checked={form.values.visit === 'first'} onChange={() => form.set('visit', 'first')} />
                  <span>
                    <T en="Yes, first visit" hi="हाँ, पहली बार" />
                  </span>
                </label>
                <label>
                  <input type="radio" name="visit" value="follow" checked={form.values.visit === 'follow'} onChange={() => form.set('visit', 'follow')} />
                  <span>
                    <T en="No, follow-up" hi="नहीं, दोबारा दिखाना है" />
                  </span>
                </label>
              </fieldset>

              {form.status === 'error' && (
                <p className={s.formError} role="alert">
                  <T en="This could not be confirmed. Check your internet connection and try again." hi="कन्फ़र्म नहीं हो पाया। इंटरनेट जाँचकर दोबारा कोशिश करें।" />
                </p>
              )}
              <div className={s.actions}>
                <button type="submit" className="btn btnPrimary" disabled={form.status === 'submitting'}>
                  {form.status === 'submitting' ? <T en="Confirming…" hi="कन्फ़र्म हो रहा है…" /> : <T en="Confirm appointment" hi="अपॉइंटमेंट कन्फ़र्म करें" />}
                </button>
                <p className={s.demo}>
                  <T
                    en="This is a demo website. Nothing is sent and no appointment is made. No payment is asked."
                    hi="यह एक डेमो वेबसाइट है। कुछ भी भेजा नहीं जाता और कोई अपॉइंटमेंट नहीं बनती। कोई भुगतान नहीं माँगा जाता।"
                  />
                </p>
              </div>
            </form>
          </>
        )}

        {step === 5 && doc && department && date && time != null && (
          <div className={s.done}>
            <span className={s.doneTick} aria-hidden>
              <Check />
            </span>
            <h2 ref={headRef} tabIndex={-1}>
              <T en="This is where the appointment would be confirmed" hi="यहाँ अपॉइंटमेंट कन्फ़र्म हो जाती" />
            </h2>
            <p className={s.demoBig} role="status">
              <T
                en="This is a demo: nothing was sent and no appointment was made."
                hi="यह एक डेमो है: कुछ भी भेजा नहीं गया और कोई अपॉइंटमेंट नहीं बनी।"
              />
            </p>
            <dl className={s.slip}>
              <div>
                <dt>
                  <T en="Patient" hi="मरीज़" />
                </dt>
                <dd>{form.values.name}</dd>
              </div>
              <div>
                <dt>
                  <T en="Doctor" hi="डॉक्टर" />
                </dt>
                <dd>
                  <TL t={doc.name} />, <TL t={department.name} />
                </dd>
              </div>
              <div>
                <dt>
                  <T en="Day and time" hi="दिन और समय" />
                </dt>
                <dd className="num">
                  <TL t={dateText(date)} />, <TL t={timeText(time)} />
                </dd>
              </div>
              <div>
                <dt>
                  <T en="Fee at the desk" hi="डेस्क पर फ़ीस" />
                </dt>
                <dd className="num">
                  {form.values.visit === 'follow' ? (
                    <T en={`${formatINR(department.fee)} (no fee if within 7 days of the last visit)`} hi={`${formatINR(department.fee)} (पिछली बार के 7 दिन के अंदर हो तो कोई फ़ीस नहीं)`} />
                  ) : (
                    formatINR(department.fee)
                  )}
                </dd>
              </div>
              <div>
                <dt>
                  <T en="Sample reference" hi="नमूना संदर्भ संख्या" />
                </dt>
                <dd className="num">{ref}</dd>
              </div>
            </dl>
            <p className={s.bring}>
              <TL t={facts.bring} /> <TL t={facts.change} />{' '}
              <span className="num">
                <T en={`Front desk: ${clinic.phone}.`} hi={`फ़्रंट डेस्क: ${clinic.phone}।`} />
              </span>
            </p>
            <div className={s.doneActions}>
              <Link href="/visit/" className="btn btnPrimary">
                <T en="How to reach the clinic" hi="क्लिनिक कैसे पहुँचें" />
              </Link>
              <button type="button" className="btn btnPlain" onClick={startAgain}>
                <T en="Book another time" hi="एक और समय बुक करें" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
