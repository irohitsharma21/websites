'use client'
import { useEffect, useRef, type RefObject } from 'react'
import { all, rules, useDemoForm } from '@rohit/kit/form'
import { cities } from '@/content/network'
import { services } from '@/content/site'
import ui from './ui.module.css'

function Err({ id, msg }: { id: string; msg?: string }) {
  if (!msg) return null
  return (
    <p className={ui.error} id={`${id}-error`}>
      {msg}
    </p>
  )
}

function Submit({ busy, label, busyLabel }: { busy: boolean; label: string; busyLabel: string }) {
  return (
    <button type="submit" className={ui.btn} aria-disabled={busy}>
      {busy && <span className={ui.spin} aria-hidden="true" />}
      {busy ? busyLabel : label}
    </button>
  )
}

// Focus follows the swap between the form and its receipt: to the receipt when it appears, and to the form's
// first field when the receipt's button puts the form back. That button is gone by then, and focus would fall to the page.
function useFocusOnDone(done: boolean, form: RefObject<HTMLFormElement | null>) {
  const ref = useRef<HTMLDivElement | null>(null)
  const was = useRef(false)
  useEffect(() => {
    if (done) ref.current?.focus()
    else if (was.current) form.current?.querySelector<HTMLElement>('input, select, textarea')?.focus()
    was.current = done
  }, [done, form])
  return ref
}

// ---------------------------------------------------------------- job application
const applyInitial = { name: '', mobile: '', email: '', city: '', years: '', notice: '', link: '', note: '' }

export function ApplyForm({ role, city }: { role: string; city: string }) {
  const form = useDemoForm({
    delay: 420,
    initial: applyInitial,
    validators: {
      name: all(rules.required('Enter your full name'), rules.minLength(3, 'Enter your full name')),
      mobile: all(rules.required('Enter your mobile number'), rules.phoneIN()),
      email: all(rules.required('Enter your email address'), rules.email()),
      city: rules.required('Enter the city you live in now'),
      years: all(rules.required('Enter your years of experience'), rules.number({ min: 0, max: 45 }, 'Enter a number between 0 and 45')),
      notice: rules.required('Choose your notice period'),
      note: rules.maxLength(600),
    },
  })
  const done = form.status === 'success'
  const doneRef = useFocusOnDone(done, form.formRef)
  const f = (n: keyof typeof applyInitial) => form.field(n, 'ap')

  if (done) {
    return (
      <div className={ui.done} ref={doneRef} tabIndex={-1} role="status">
        <h3 className={ui.h3}>That is how an application would go in.</h3>
        <p>
          <strong>This is a demo: nothing was sent and no application was made.</strong> On a live site, the recruiter for {city} would receive these details and reply
          within a week.
        </p>
        <dl>
          <dt>Role</dt>
          <dd>{role}, {city}</dd>
          <dt>Name</dt>
          <dd>{form.values.name}</dd>
          <dt>Experience</dt>
          <dd>{form.values.years} years · {form.values.notice}</dd>
        </dl>
        <button type="button" className={`${ui.btn} ${ui.btnQuiet}`} onClick={form.reset}>
          Clear the form
        </button>
      </div>
    )
  }

  return (
    <form ref={form.formRef} onSubmit={form.submit} noValidate className={ui.form}>
      <div className={ui.field}>
        <label htmlFor="ap-name">Full name</label>
        <input type="text" autoComplete="name" className={ui.input} {...f('name')} />
        <Err id="ap-name" msg={form.errors.name} />
      </div>
      <div className={ui.field}>
        <label htmlFor="ap-mobile">Mobile number</label>
        <input type="tel" inputMode="tel" autoComplete="tel" className={ui.input} placeholder="98765 43210" {...f('mobile')} />
        <Err id="ap-mobile" msg={form.errors.mobile} />
      </div>
      <div className={ui.field}>
        <label htmlFor="ap-email">Email</label>
        <input type="email" autoComplete="email" className={ui.input} {...f('email')} />
        <Err id="ap-email" msg={form.errors.email} />
      </div>
      <div className={ui.field}>
        <label htmlFor="ap-city">Current city</label>
        <input type="text" autoComplete="address-level2" className={ui.input} {...f('city')} />
        <Err id="ap-city" msg={form.errors.city} />
      </div>
      <div className={ui.field}>
        <label htmlFor="ap-years">Years of experience</label>
        <input type="text" inputMode="decimal" className={ui.input} {...f('years')} />
        <Err id="ap-years" msg={form.errors.years} />
      </div>
      <div className={ui.field}>
        <label htmlFor="ap-notice">Notice period</label>
        <select className={ui.input} {...f('notice')}>
          <option value="">Choose</option>
          <option>Can join immediately</option>
          <option>15 days</option>
          <option>30 days</option>
          <option>60 days</option>
          <option>90 days</option>
        </select>
        <Err id="ap-notice" msg={form.errors.notice} />
      </div>
      <div className={`${ui.field} ${ui.wide}`}>
        <label htmlFor="ap-link">
          Link to your CV or LinkedIn profile <span>(optional)</span>
        </label>
        <input type="url" inputMode="url" className={ui.input} placeholder="https://" {...f('link')} />
      </div>
      <div className={`${ui.field} ${ui.wide}`}>
        <label htmlFor="ap-note">
          Why this role? <span>(optional, up to 600 characters)</span>
        </label>
        <textarea className={ui.input} rows={4} {...f('note')} />
        <Err id="ap-note" msg={form.errors.note} />
      </div>
      {form.formError && (
        <p className={`${ui.formError} ${ui.wide}`} role="alert">
          {form.formError}
        </p>
      )}
      <div className={`${ui.formFoot} ${ui.wide}`}>
        <Submit busy={form.status === 'submitting'} label="Submit application" busyLabel="Checking" />
        <p className={ui.demo}>Demo form. Nothing you type leaves this page, and no application is made.</p>
      </div>
    </form>
  )
}

// ---------------------------------------------------------------- freight enquiry
const enquiryInitial = { name: '', company: '', mobile: '', email: '', service: '', from: '', to: '', load: '', note: '' }

export function EnquiryForm() {
  const form = useDemoForm({
    delay: 420,
    initial: enquiryInitial,
    validators: {
      name: all(rules.required('Enter your name'), rules.minLength(3, 'Enter your full name')),
      company: rules.required('Enter your company or firm name'),
      mobile: all(rules.required('Enter your mobile number'), rules.phoneIN()),
      email: rules.email(),
      service: rules.required('Choose a service'),
      from: rules.required('Choose where the goods start'),
      to: all(rules.required('Choose where the goods are going'), (v, vals) => (v && v === (vals as typeof enquiryInitial).from ? 'Choose a different city from the origin' : null)),
      load: rules.required('Describe the load: for example, 40 cartons, 600 kg, every week'),
      note: rules.maxLength(600),
    },
  })
  const done = form.status === 'success'
  const doneRef = useFocusOnDone(done, form.formRef)
  const f = (n: keyof typeof enquiryInitial) => form.field(n, 'en')
  // The lane picked on the truck arrives in the address: /contact/?from=ludhiana&to=kanpur
  const { set } = form
  useEffect(() => {
    const q = new URLSearchParams(window.location.search)
    for (const k of ['from', 'to'] as const) {
      const c = cities.find((x) => x.id === q.get(k))
      if (c) set(k, c.name)
    }
  }, [set])

  if (done) {
    return (
      <div className={ui.done} ref={doneRef} tabIndex={-1} role="status">
        <h3 className={ui.h3}>That is what our sales desk would receive.</h3>
        <p>
          <strong>This is a demo: nothing was sent and no enquiry was made.</strong> On a live site, the branch nearest to {form.values.from} would call back with a rate
          within one working day.
        </p>
        <dl>
          <dt>Lane</dt>
          <dd>{form.values.from} to {form.values.to}</dd>
          <dt>Service</dt>
          <dd>{form.values.service}</dd>
          <dt>Load</dt>
          <dd>{form.values.load}</dd>
          <dt>Contact</dt>
          <dd>{form.values.name}, {form.values.company}</dd>
        </dl>
        <button type="button" className={`${ui.btn} ${ui.btnQuiet}`} onClick={form.reset}>
          Start another enquiry
        </button>
      </div>
    )
  }

  return (
    <form ref={form.formRef} onSubmit={form.submit} noValidate className={ui.form}>
      <div className={ui.field}>
        <label htmlFor="en-from">Goods start at</label>
        <select className={ui.input} {...f('from')}>
          <option value="">Choose a city</option>
          {cities.map((c) => (
            <option key={c.id}>{c.name}</option>
          ))}
        </select>
        <Err id="en-from" msg={form.errors.from} />
      </div>
      <div className={ui.field}>
        <label htmlFor="en-to">Goods go to</label>
        <select className={ui.input} {...f('to')}>
          <option value="">Choose a city</option>
          {cities.map((c) => (
            <option key={c.id}>{c.name}</option>
          ))}
        </select>
        <Err id="en-to" msg={form.errors.to} />
      </div>
      <div className={ui.field}>
        <label htmlFor="en-service">Service</label>
        <select className={ui.input} {...f('service')}>
          <option value="">Choose a service</option>
          {services.map((v) => (
            <option key={v.id}>{v.name}</option>
          ))}
          <option>Not sure yet</option>
        </select>
        <Err id="en-service" msg={form.errors.service} />
      </div>
      <div className={ui.field}>
        <label htmlFor="en-load">The load</label>
        <input type="text" className={ui.input} placeholder="40 cartons, 600 kg, every week" {...f('load')} />
        <Err id="en-load" msg={form.errors.load} />
      </div>
      <div className={ui.field}>
        <label htmlFor="en-name">Your name</label>
        <input type="text" autoComplete="name" className={ui.input} {...f('name')} />
        <Err id="en-name" msg={form.errors.name} />
      </div>
      <div className={ui.field}>
        <label htmlFor="en-company">Company or firm</label>
        <input type="text" autoComplete="organization" className={ui.input} {...f('company')} />
        <Err id="en-company" msg={form.errors.company} />
      </div>
      <div className={ui.field}>
        <label htmlFor="en-mobile">Mobile number</label>
        <input type="tel" inputMode="tel" autoComplete="tel" className={ui.input} placeholder="98765 43210" {...f('mobile')} />
        <Err id="en-mobile" msg={form.errors.mobile} />
      </div>
      <div className={ui.field}>
        <label htmlFor="en-email">
          Email <span>(optional)</span>
        </label>
        <input type="email" autoComplete="email" className={ui.input} {...f('email')} />
        <Err id="en-email" msg={form.errors.email} />
      </div>
      <div className={`${ui.field} ${ui.wide}`}>
        <label htmlFor="en-note">
          Anything else we should know <span>(optional)</span>
        </label>
        <textarea className={ui.input} rows={4} {...f('note')} />
        <Err id="en-note" msg={form.errors.note} />
      </div>
      {form.formError && (
        <p className={`${ui.formError} ${ui.wide}`} role="alert">
          {form.formError}
        </p>
      )}
      <div className={`${ui.formFoot} ${ui.wide}`}>
        <Submit busy={form.status === 'submitting'} label="Send enquiry" busyLabel="Checking" />
        <p className={ui.demo}>Demo form. Nothing you type leaves this page, and no enquiry is made.</p>
      </div>
    </form>
  )
}
