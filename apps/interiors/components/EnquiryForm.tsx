'use client'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { all, rules, useDemoForm } from '@rohit/kit/form'
import { formatINR } from '@rohit/kit/inr'
import { detectQuality, webglInfo } from '@rohit/kit/quality'
import type { Look } from '@/content/room'
import { LAST_KEY, decodeLook, defaultLook, encodeLook, find, lookCost } from '@/lib/look'
import type { Compositor } from '@/lib/compositor'
import s from './enquiry.module.css'

const cities = ['Lucknow', 'Kanpur', 'Prayagraj', 'Varanasi', 'Ayodhya', 'Another city']
const rooms = ['Drawing room', 'Bedroom', 'Kitchen', 'Dining room', 'Study', 'The whole house']
const budgets = ['Under ₹3 lakh', '₹3–6 lakh', '₹6–12 lakh', '₹12–25 lakh', 'Above ₹25 lakh', 'Not sure yet']
const timelines = ['Within a month', 'In 1–3 months', 'In 3–6 months', 'Just exploring']

type V = { name: string; phone: string; city: string; room: string; size: string; budget: string; timeline: string; note: string }
const initial: V = { name: '', phone: '', city: '', room: '', size: '', budget: '', timeline: '', note: '' }

export default function EnquiryForm() {
  const [look, setLook] = useState<Look | null>(null)
  const [made, setMade] = useState(false) // did this visitor make a room, or follow a link to one?
  const [attach, setAttach] = useState(false)
  const [shown, setShown] = useState(false)
  const canvas = useRef<HTMLCanvasElement>(null)
  const comp = useRef<Compositor | null>(null)
  const doneRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let own: Look | null = null
    try { own = decodeLook(new URLSearchParams(window.location.search).get('look')) ?? decodeLook(window.localStorage.getItem(LAST_KEY)) } catch {}
    const l = own ?? defaultLook
    setLook(l)
    setMade(!!own)
    setAttach(!!own)
    let gone = false
    import('@/lib/compositor').then(({ Compositor }) => {
      if (gone || !canvas.current) return
      const gl = webglInfo()
      comp.current = new Compositor({ canvas: canvas.current, size: detectQuality() === 'high' ? 1600 : 1000, webgl: gl.supported && !gl.software, plain: true, onFirstFrame: () => setShown(true) }, l)
    })
    return () => { gone = true; comp.current?.destroy(); comp.current = null }
  }, [])

  const f = useDemoForm<V>({
    initial,
    validators: {
      name: all(rules.required('Tell us your name'), rules.minLength(2, 'That looks too short')),
      phone: all(rules.required('We need a number to call back'), rules.phoneIN()),
      city: rules.required('Choose your city'),
      room: rules.required('Choose the room'),
      size: all(rules.required('A rough size is fine'), rules.number({ min: 40, max: 20000, integer: true }, 'Enter the area in sq ft, between 40 and 20,000')),
      budget: rules.required('Choose a band, or “Not sure yet”'),
      timeline: rules.required('Choose roughly when'),
      note: rules.maxLength(500),
    },
    delay: 1000,
  })
  const colRef = useRef<HTMLDivElement>(null)
  const [minH, setMinH] = useState(0)
  useEffect(() => {
    if (f.status === 'submitting' && colRef.current) setMinH(colRef.current.offsetHeight)
    if (f.status === 'idle') setMinH(0)
    if (f.status === 'success') { doneRef.current?.focus({ preventScroll: true }); colRef.current?.scrollIntoView({ block: 'start' }) }
  }, [f.status])

  const cost = look ? lookCost(look) : null
  const err = (k: keyof V) => (f.errors[k] ? <p className={s.err} id={`e-${k}-error`}>{f.errors[k]}</p> : null)

  return (
    <div className={s.wrap}>
      <aside className={s.look} aria-label={made ? 'The look you are sending' : 'The room on our first page'}>
        <div className={s.pic} data-shown={shown}><canvas ref={canvas} role="img" aria-label={look ? `The room with ${find.wall(look.wall).name} walls, ${find.floor(look.floor).name} floor and the sofa in ${find.sofa(look.sofa).name}, at ${find.time(look.time).name}` : 'The room'} /></div>
        {look && !made && (
          <div className={s.unmade}>
            <p>You have not made a room yet, so nothing goes with this form. This is ours, as it stands.</p>
            <p className={s.lookLinks}><Link href="/#room">Make yours first</Link></p>
          </div>
        )}
        {look && made && (
          <>
            <dl className={s.spec}>
              <div><dt>Wall</dt><dd><i style={{ background: find.wall(look.wall).hex }} />{find.wall(look.wall).name}</dd></div>
              <div><dt>Floor</dt><dd><i style={{ background: find.floor(look.floor).swatch }} />{find.floor(look.floor).name}</dd></div>
              <div><dt>Sofa</dt><dd><i style={{ background: find.sofa(look.sofa).hex }} />{find.sofa(look.sofa).name}</dd></div>
              <div><dt>Hour</dt><dd>{find.time(look.time).name}</dd></div>
              {cost && <div><dt>Rough cost</dt><dd className={s.num}>{formatINR(cost[0])} – {formatINR(cost[1])}</dd></div>}
            </dl>
            <p className={s.lookLinks}><Link href={`/?look=${encodeLook(look)}#room`}>Change this look</Link></p>
          </>
        )}
      </aside>

      <div className={s.formCol} ref={colRef} style={f.status === 'success' && minH ? { minHeight: minH } : undefined}>
        <h1 className={s.h1}>Tell us about the room.</h1>
        {f.status === 'success' ? (
          <div className={s.done} ref={doneRef} tabIndex={-1} role="status">
            <h2>Thank you, {f.values.name.trim().split(' ')[0]}.</h2>
            <p className={s.demo}>This is a demo: nothing was sent and no enquiry was made.</p>
            <p>On a real site the studio would now have your {f.values.room.toLowerCase()} in {f.values.city}, about {f.values.size} sq ft, {f.values.budget.toLowerCase()}, {f.values.timeline.toLowerCase()}{made && attach && look ? `, with the look “${find.wall(look.wall).name}, ${find.floor(look.floor).name.toLowerCase()}, ${find.sofa(look.sofa).name.toLowerCase()}” attached` : ''}, and would call {f.values.phone} within a working day.</p>
            <div className={s.doneActions}>
              <Link href="/" className={s.btn}>Back to the room</Link>
              <button type="button" className={s.btn2} onClick={f.reset}>Send another</button>
            </div>
          </div>
        ) : (
          <form ref={f.formRef} onSubmit={f.submit} noValidate className={s.form} aria-describedby="demo-note">
            <p className={s.lede}>A few facts so the first call is useful. We reply within a working day with a time for a site visit.</p>
            <div className={s.two}>
              <div className={s.field}><label htmlFor="e-name">Your name</label><input type="text" autoComplete="name" {...f.field('name', 'e')} />{err('name')}</div>
              <div className={s.field}><label htmlFor="e-phone">Mobile number</label><input type="tel" inputMode="tel" autoComplete="tel" placeholder="98xxx xxxxx" {...f.field('phone', 'e')} />{err('phone')}</div>
            </div>
            <div className={s.two}>
              <div className={s.field}><label htmlFor="e-city">City</label><select {...f.field('city', 'e')}><option value="">Choose</option>{cities.map((c) => <option key={c}>{c}</option>)}</select>{err('city')}</div>
              <div className={s.field}><label htmlFor="e-room">Room</label><select {...f.field('room', 'e')}><option value="">Choose</option>{rooms.map((c) => <option key={c}>{c}</option>)}</select>{err('room')}</div>
            </div>
            <div className={s.two}>
              <div className={s.field}><label htmlFor="e-size">Size, in sq ft</label><input type="text" inputMode="numeric" placeholder="e.g. 230" {...f.field('size', 'e')} />{err('size')}</div>
              <div className={s.field}><label htmlFor="e-budget">Budget band</label><select {...f.field('budget', 'e')}><option value="">Choose</option>{budgets.map((c) => <option key={c}>{c}</option>)}</select>{err('budget')}</div>
            </div>
            <div className={s.field}><label htmlFor="e-timeline">When would you like to start?</label><select {...f.field('timeline', 'e')}><option value="">Choose</option>{timelines.map((c) => <option key={c}>{c}</option>)}</select>{err('timeline')}</div>
            <div className={s.field}><label htmlFor="e-note">Anything we should know <span>(optional)</span></label><textarea rows={3} {...f.field('note', 'e')} />{err('note')}</div>
            {made && <label className={s.attach}><input type="checkbox" checked={attach} onChange={(e) => setAttach(e.target.checked)} /><span>Attach the look from the room</span></label>}
            {f.formError && <p className={s.formErr} role="alert">{f.formError}</p>}
            <div className={s.submitRow}>
              <button type="submit" className={s.btn} disabled={f.status === 'submitting'} data-busy={f.status === 'submitting'}>{f.status === 'submitting' ? 'Sending…' : 'Send enquiry'}</button>
              <p id="demo-note" className={s.demo}>Demo form. Nothing is sent or stored, and the studio is fictional.</p>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
