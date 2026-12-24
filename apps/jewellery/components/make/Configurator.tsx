'use client'
import { useEffect, useId, useState } from 'react'
import { formatINR } from '@rohit/kit/inr'
import { all, rules, useDemoForm } from '@rohit/kit/form'
import { useLocalState } from '@rohit/kit/storage'
import { Stage } from '@/components/ring/Stage'
import {
  CARATS, CUTS, ENGRAVING_MAX, METALS, SIZES, STONES, circumferenceToSize, cleanEngraving, decodeDesign, describe, encodeDesign, metalGrams, priceOf, sizeToDiameter,
  stoneById, stoneWidth, cutById, type Design,
} from '@/lib/design'
import { setDesign, useDesign } from '@/lib/store'
import { Slip } from './Slip'
import css from './Configurator.module.css'

interface Saved {
  id: string
  design: Design
  total: number
}

export function Configurator() {
  return (
    <div className={css.wrap}>
      <div className={css.stageCol}>
        <Stage className={css.stage} sizes="(min-width: 900px) 55vw, 100vw" priority hint initialPose={{ yaw: -0.55, pitch: 0.7, zoom: 1.12, focus: 0.14, free: 1, drift: 1 }} />
      </div>
      <Panel />
      <PriceBar />
    </div>
  )
}

export function PriceBar() {
  const design = useDesign()
  const slip = priceOf(design)
  return (
    <a href="#slip" className={css.bar}>
      <span>
        {cutById(design.cut).name}, {design.carat.toFixed(2)} ct
        <small>See the slip</small>
      </span>
      <strong className="num">{formatINR(slip.total)}</strong>
    </a>
  )
}

export function Panel({ as = 'h1' }: { as?: 'h1' | 'h2' }) {
  const Heading = as
  const design = useDesign()
  const slip = priceOf(design)
  const [saved, setSaved, savedReady] = useLocalState<Saved[]>('ratti-tola:saved:v1', [])
  const [copied, setCopied] = useState<'idle' | 'done' | 'failed'>('idle')
  const [justSaved, setJustSaved] = useState(false)

  // a shared link opens with that design
  useEffect(() => {
    const d = decodeDesign(window.location.search)
    if (d) setDesign(d)
  }, [])

  const save = () => {
    const id = encodeDesign(design)
    setSaved((list) => [{ id, design, total: slip.total }, ...list.filter((s) => s.id !== id)].slice(0, 6))
    setJustSaved(true)
    window.setTimeout(() => setJustSaved(false), 2200)
  }
  const copy = async () => {
    const url = `${window.location.origin}/make/?${encodeDesign(design)}`
    try {
      await navigator.clipboard.writeText(url)
      setCopied('done')
    } catch {
      setCopied('failed')
    }
    window.setTimeout(() => setCopied('idle'), 2600)
  }

  return (
      <div className={css.panel}>
        <Heading className={css.title}>Make the ring yours.</Heading>
        <p className={css.lede}>Six choices. The ring and the slip follow each one. Nothing here is an order: it is the estimate you would get at our counter.</p>

        <fieldset className={css.group}>
          <legend>Metal</legend>
          <div className={css.rows}>
            {METALS.map((m) => (
              <label key={m.id} className={css.row}>
                <input type="radio" name="metal" checked={design.metal === m.id} onChange={() => setDesign({ metal: m.id })} />
                <span className={css.dot} style={{ background: m.swatch }} aria-hidden="true" />
                <span className={css.rowMain}>
                  {m.name}
                  <small>
                    {m.fineness} · {formatINR(m.rate)} per gram
                  </small>
                </span>
                <span className={css.tick} aria-hidden="true" />
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className={css.group}>
          <legend>Stone</legend>
          <div className={css.tiles}>
            {STONES.map((s) => (
              <label key={s.id} className={css.tile}>
                <input type="radio" name="stone" checked={design.stone === s.id} onChange={() => setDesign({ stone: s.id })} />
                <span className={css.gem} style={{ background: s.swatch }} aria-hidden="true" />
                <span>{s.name}</span>
              </label>
            ))}
          </div>
          <p className={css.note}>{stoneById(design.stone).note} Lab-certified.</p>
        </fieldset>

        <fieldset className={css.group}>
          <legend>Cut</legend>
          <div className={css.pair}>
            {CUTS.map((c) => (
              <label key={c.id} className={css.choice}>
                <input type="radio" name="cut" checked={design.cut === c.id} onChange={() => setDesign({ cut: c.id })} />
                <span>
                  {c.name}
                  <small>{c.note}</small>
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className={css.group}>
          <legend>Carat</legend>
          <div className={css.carats}>
            {CARATS.map((c) => (
              <label key={c} className={css.carat}>
                <input type="radio" name="carat" checked={design.carat === c} onChange={() => setDesign({ carat: c })} />
                <span className="num">{c.toFixed(2)}</span>
              </label>
            ))}
          </div>
          <p className={css.note}>
            About <span className="numText">{stoneWidth(design.carat, design.cut).toFixed(1)} mm</span> across{design.cut === 'oval' ? ' and ' + (stoneWidth(design.carat, design.cut) * 1.36).toFixed(1) + ' mm long' : ''}.
          </p>
        </fieldset>

        <SizeField size={design.size} />

        <div className={css.group} id="engraving">
          <label className={css.legend} htmlFor="engrave">
            Engraving
          </label>
          <div className={css.engrave}>
            <input
              id="engrave"
              type="text"
              inputMode="text"
              autoComplete="off"
              maxLength={ENGRAVING_MAX}
              placeholder="For Meera · 2027"
              value={design.engraving}
              onChange={(e) => setDesign({ engraving: cleanEngraving(e.target.value) })}
              aria-describedby="engrave-help"
            />
            <span className="num" aria-hidden="true">
              {design.engraving.length}/{ENGRAVING_MAX}
            </span>
          </div>
          <p className={css.note} id="engrave-help">
            Letters, numbers and . &amp; ’ - only, up to {ENGRAVING_MAX} characters. Cut inside the band at no charge: tilt the ring to read it.
          </p>
        </div>

        <Slip design={design} id="slip" />
        <p className={css.weight}>
          Finished weight about <span className="numText">{metalGrams(design).toFixed(2)} g</span> of metal for size <span className="numText">{design.size}</span>. Ready in 18 to 21 days.
        </p>

        <div className={css.actions}>
          <button type="button" className={css.btn} onClick={save}>
            {justSaved ? 'Saved on this device' : 'Save this design'}
          </button>
          <button type="button" className={css.btnGhost} onClick={copy}>
            {copied === 'done' ? 'Link copied' : copied === 'failed' ? 'Could not copy' : 'Copy a link to it'}
          </button>
        </div>

        <section className={css.saved} aria-labelledby="saved-h">
          <h2 id="saved-h">Saved designs</h2>
          {!savedReady ? null : saved.length === 0 ? (
            <p className={css.empty}>Nothing saved yet. Save two versions to compare them: they stay on this device only.</p>
          ) : (
            <ul>
              {saved.map((s) => (
                <li key={s.id}>
                  <button type="button" className={css.savedLoad} onClick={() => setDesign(s.design)} aria-label={`Load ${describe(s.design)}`}>
                    <span>{describe(s.design)}</span>
                    <span className="num">{formatINR(s.total)}</span>
                  </button>
                  <button type="button" className={css.savedRemove} onClick={() => setSaved((l) => l.filter((x) => x.id !== s.id))} aria-label={`Remove ${describe(s.design)}`}>
                    Remove
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        <Enquiry design={design} total={slip.total} />
      </div>
  )
}

function SizeField({ size }: { size: number }) {
  const [open, setOpen] = useState(false)
  const [how, setHow] = useState<'ring' | 'finger'>('ring')
  const [mm, setMm] = useState('')
  const id = useId()
  const n = Number(mm.replace(',', '.'))
  const circ = how === 'ring' ? n * Math.PI : n
  const found = mm.trim() && Number.isFinite(n) ? circumferenceToSize(circ) : null
  const valid = found != null && found >= SIZES[0] && found <= SIZES[SIZES.length - 1]
  return (
    <div className={css.group}>
      <label className={css.legend} htmlFor={`${id}-size`}>
        Ring size
      </label>
      <div className={css.sizeRow}>
        <div className={css.select}>
          <select id={`${id}-size`} value={size} onChange={(e) => setDesign({ size: Number(e.target.value) })}>
            {SIZES.map((s) => (
              <option key={s} value={s}>
                {s} · {sizeToDiameter(s).toFixed(1)} mm inside
              </option>
            ))}
          </select>
          <svg viewBox="0 0 12 8" width="12" height="8" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
            <path d="m1 1 5 5 5-5" />
          </svg>
        </div>
        <button type="button" className={css.textBtn} aria-expanded={open} aria-controls={`${id}-finder`} onClick={() => setOpen((o) => !o)}>
          {open ? 'Close the size finder' : 'Find my size'}
        </button>
      </div>
      <div className={css.finder} id={`${id}-finder`} hidden={!open}>
        <div className={css.pair} role="radiogroup" aria-label="How will you measure?">
          <label className={css.choice}>
            <input type="radio" name="how" checked={how === 'ring'} onChange={() => setHow('ring')} />
            <span>
              A ring that fits
              <small>Measure straight across the inside</small>
            </span>
          </label>
          <label className={css.choice}>
            <input type="radio" name="how" checked={how === 'finger'} onChange={() => setHow('finger')} />
            <span>
              My finger
              <small>Wrap a strip of paper, mark, measure</small>
            </span>
          </label>
        </div>
        <label className={css.mm} htmlFor={`${id}-mm`}>
          {how === 'ring' ? 'Inside diameter' : 'Around the finger'}, in mm
          <input id={`${id}-mm`} type="text" inputMode="decimal" placeholder={how === 'ring' ? '17.2' : '54'} value={mm} onChange={(e) => setMm(e.target.value.replace(/[^0-9.,]/g, '').slice(0, 5))} />
        </label>
        <p className={css.result} aria-live="polite">
          {!mm.trim() ? (
            'Indian sizes follow the inside circumference: size = circumference in mm − 40.'
          ) : valid ? (
            <>
              That is Indian size <strong className="num">{found}</strong>.{' '}
              <button type="button" className={css.textBtn} onClick={() => { setDesign({ size: found as number }); setOpen(false) }}>
                Use size {found}
              </button>
            </>
          ) : (
            <span className={css.err}>That falls outside sizes 5 to 26. Check the measurement, or let us size you at the atelier.</span>
          )}
        </p>
      </div>
    </div>
  )
}

function Enquiry({ design, total }: { design: Design; total: number }) {
  const form = useDemoForm({
    initial: { name: '', phone: '', how: 'call', note: '' },
    validators: {
      name: all(rules.required('Tell us your name'), rules.minLength(2, 'That looks too short')),
      phone: all(rules.required('We need a number to call back'), rules.phoneIN()),
      note: rules.maxLength(300),
    },
  })
  if (form.status === 'success') {
    return (
      <section className={css.enquiry} id="enquire" aria-live="polite">
        <h2>Thank you, {form.values.name.trim().split(' ')[0]}.</h2>
        <p className={css.demoDone}>This is a demo: nothing was sent and no enquiry or order was made.</p>
        <p className={css.lede}>
          On a real site, Ratti &amp; Tola would now have this design: {describe(design)}
          {design.engraving.trim() ? `, engraved “${design.engraving.trim()}”` : ''}, estimated at <span className="numText">{formatINR(total)}</span>.
        </p>
        <button type="button" className={css.btnGhost} onClick={form.reset}>
          Start another enquiry
        </button>
      </section>
    )
  }
  const busy = form.status === 'submitting'
  return (
    <section className={css.enquiry} id="enquire">
      <h2>Send this design to the atelier.</h2>
      <p className={css.lede}>
        {describe(design)}, about <span className="numText">{formatINR(total)}</span>.
      </p>
      <form ref={form.formRef} onSubmit={form.submit} noValidate>
        <div className={css.field}>
          <label htmlFor="f-name">Your name</label>
          <input type="text" autoComplete="name" {...form.field('name')} />
          {form.errors.name ? <p className={css.err} id="f-name-error">{form.errors.name}</p> : null}
        </div>
        <div className={css.field}>
          <label htmlFor="f-phone">Mobile number</label>
          <input type="tel" inputMode="tel" autoComplete="tel" placeholder="98290 00000" {...form.field('phone')} />
          {form.errors.phone ? <p className={css.err} id="f-phone-error">{form.errors.phone}</p> : null}
        </div>
        <div className={css.field}>
          <label htmlFor="f-how">How should we reply?</label>
          <div className={css.select}>
            <select {...form.field('how')}>
              <option value="call">Call me</option>
              <option value="whatsapp">Message me on WhatsApp</option>
              <option value="visit">I will visit the atelier</option>
            </select>
            <svg viewBox="0 0 12 8" width="12" height="8" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
              <path d="m1 1 5 5 5-5" />
            </svg>
          </div>
        </div>
        <div className={css.field}>
          <label htmlFor="f-note">Anything we should know? (optional)</label>
          <textarea rows={3} {...form.field('note')} />
          {form.errors.note ? <p className={css.err} id="f-note-error">{form.errors.note}</p> : null}
        </div>
        {form.formError ? <p className={css.err} role="alert">{form.formError}</p> : null}
        <div className={css.submit}>
          <button type="submit" className={css.btn} disabled={busy} aria-busy={busy}>
            {busy ? 'Sending…' : 'Send enquiry'}
          </button>
          <p className={css.demo}>This is a demo form: nothing is sent anywhere and no order is placed.</p>
        </div>
      </form>
    </section>
  )
}
