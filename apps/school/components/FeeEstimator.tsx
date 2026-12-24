'use client'
import { useState } from 'react'
import { formatINR } from '@rohit/kit/inr'
import { useLocalState } from '@rohit/kit/storage'
import { classNames, coachingPlans, included, notIncluded, oneTime, siblings, zones } from '@/content/school'
import { defaultFee, estimate, type FeeInput } from '@/lib/fees'
import { CoinStacks, type TermStack } from './CoinStacks'
import s from './fee.module.css'

function Choice({
  name,
  value,
  checked,
  onChange,
  label,
  note,
  price,
  disabled,
}: {
  name: string
  value: string
  checked: boolean
  onChange: (v: string) => void
  label: string
  note?: string
  price?: string
  disabled?: boolean
}) {
  return (
    <label className={s.choice} data-on={checked || undefined} data-off={disabled || undefined}>
      <input type="radio" name={name} value={value} checked={checked} disabled={disabled} onChange={() => onChange(value)} />
      <span className={s.radio} aria-hidden="true" />
      <span className={s.choiceText}>
        <span className={s.choiceLabel}>{label}</span>
        {note ? <span className={s.choiceNote}>{note}</span> : null}
      </span>
      {price ? <span className={s.choicePrice}>{price}</span> : null}
    </label>
  )
}

export function FeeEstimator() {
  const [input, setInput] = useLocalState<FeeInput>('sgs-fee-v1', defaultFee)
  const [copied, setCopied] = useState<'idle' | 'done' | 'failed'>('idle')
  const set = (patch: Partial<FeeInput>) => {
    setInput((prev) => ({ ...prev, ...patch }))
    setCopied('idle')
  }
  const e = estimate(input)
  const cls = classNames[input.cls]
  const isSec = e.g.id === 'sec'

  const lines: { label: string; term: number | null; year: number }[] = [
    { label: `Tuition, ${cls}`, term: e.tuition, year: e.tuition * 3 },
  ]
  if (e.concession) lines.push({ label: `Sibling concession, ${e.sib.pct}% of tuition`, term: -e.concession, year: -e.concession * 3 })
  if (e.bus) lines.push({ label: `School bus, ${e.zone.label}`, term: e.bus, year: e.bus * 3 })
  if (e.coach) lines.push({ label: `Coaching, ${e.plan.label}`, term: e.coach, year: e.coach * 3 })
  lines.push({ label: 'Activities and examinations, once a year', term: null, year: e.annual })
  if (e.isNew) {
    lines.push({ label: 'Admission fee, once', term: null, year: oneTime.admission })
    lines.push({ label: 'Deposit, returned when the child leaves', term: null, year: oneTime.deposit })
  }

  const termParts: TermStack['parts'] = [
    { kind: 'tuition', amount: e.tuition - e.concession },
    { kind: 'bus', amount: e.bus },
    { kind: 'coaching', amount: e.coach },
  ]
  const terms: TermStack[] = [
    { label: 'Term 1', when: 'April', total: e.term1, parts: [...termParts, { kind: 'annual', amount: e.annual }, { kind: 'once', amount: e.once }] },
    { label: 'Term 2', when: 'August', total: e.perTerm, parts: termParts },
    { label: 'Term 3', when: 'December', total: e.perTerm, parts: termParts },
  ]

  const copy = async () => {
    const text = [
      `Sheesham Grove School, fee estimate for ${cls} (${e.isNew ? 'new admission' : 'continuing student'}), session 2027–28`,
      ...lines.map((l) => `${l.label}: ${formatINR(l.year)}`),
      `Term 1 (April): ${formatINR(e.term1)}`,
      `Terms 2 and 3: ${formatINR(e.perTerm)} each`,
      `Year total: ${formatINR(e.year)}`,
      'Concept website: the school is fictional and this is only an estimate.',
    ].join('\n')
    try {
      await navigator.clipboard.writeText(text)
      setCopied('done')
    } catch {
      setCopied('failed')
    }
  }

  return (
    <div className={s.tool}>
      <form className={s.controls} onSubmit={(ev) => ev.preventDefault()} aria-label="Fee estimator">
        <div className={s.field}>
          <label htmlFor="fee-class" className={s.legend}>
            Which class?
          </label>
          <div className={s.selectWrap}>
            <select id="fee-class" value={input.cls} onChange={(ev) => set({ cls: Number(ev.target.value) })}>
              {classNames.map((c, i) => (
                <option key={c} value={i}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <p className={s.hint}>
            {e.g.label}: {formatINR(e.tuition)} tuition a term.
          </p>
        </div>

        <fieldset className={s.field}>
          <legend className={s.legend}>New to the school?</legend>
          <div className={s.pair}>
            <Choice name="new" value="yes" checked={e.isNew} onChange={() => set({ isNew: true })} label="Yes, a new admission" disabled={input.cls === 12} />
            <Choice name="new" value="no" checked={!e.isNew} onChange={() => set({ isNew: false })} label="No, already here" />
          </div>
          {input.cls === 12 ? <p className={s.hint}>Class 10 takes no new admissions, so this is shown for a continuing student.</p> : null}
        </fieldset>

        <fieldset className={s.field} id="bus">
          <legend className={s.legend}>School bus</legend>
          <div className={s.stack}>
            {zones.map((z) => (
              <Choice
                key={z.id}
                name="zone"
                value={z.id}
                checked={input.zone === z.id}
                onChange={(v) => set({ zone: v })}
                label={z.label}
                note={z.areas}
                price={z.perTerm ? `${formatINR(z.perTerm)} a term` : undefined}
              />
            ))}
          </div>
          <p className={s.hint}>Not sure of your zone? It goes by road distance from the school gate; the office will confirm it.</p>
        </fieldset>

        <fieldset className={s.field}>
          <legend className={s.legend}>Brother or sister at the school?</legend>
          <div className={s.stack}>
            {siblings.map((x) => (
              <Choice
                key={x.id}
                name="sib"
                value={x.id}
                checked={input.sib === x.id}
                onChange={(v) => set({ sib: v })}
                label={x.label}
                price={x.pct ? `${x.pct}% off tuition` : undefined}
              />
            ))}
          </div>
          <p className={s.hint}>The concession applies to the younger child’s tuition, every term.</p>
        </fieldset>

        <fieldset className={s.field} disabled={!e.coachingOk}>
          <legend className={s.legend}>Evening coaching</legend>
          <div className={s.stack}>
            {coachingPlans.map((p) => (
              <Choice
                key={p.id}
                name="plan"
                value={p.id}
                checked={e.plan.id === p.id}
                onChange={(v) => set({ plan: v })}
                label={p.label}
                note={p.note}
                price={p.mid ? `${formatINR(isSec ? p.sec : p.mid)} a term` : undefined}
                disabled={!e.coachingOk}
              />
            ))}
          </div>
          <p className={s.hint}>
            {e.coachingOk
              ? 'The price shown is for students of the day school.'
              : `The coaching centre is for Classes 6 to 10, so there is nothing to add for ${cls}.`}
          </p>
        </fieldset>

        <a className={s.bar} href="#estimate">
          <span>
            <span className={s.barLabel}>Year total</span>
            <span className={s.barSum} key={e.year}>
              {formatINR(e.year)}
            </span>
          </span>
          <span className={s.barGo}>See the breakdown</span>
        </a>
      </form>

      <section className={s.result} id="estimate" aria-labelledby="estimate-h">
        <h2 id="estimate-h" className={s.resultTitle}>
          {cls}, {e.isNew ? 'first year' : 'continuing'}
        </h2>
        <CoinStacks terms={terms} />
        <div className={s.totals} aria-live="polite">
          <p className={s.total}>
            <span className={s.totalLabel}>Term 1, due by 10 April</span>
            <span className={s.totalSum} key={`a${e.term1}`}>
              {formatINR(e.term1)}
            </span>
          </p>
          <p className={s.total}>
            <span className={s.totalLabel}>Terms 2 and 3, August and December</span>
            <span className={s.totalSum} key={`b${e.perTerm}`}>
              {formatINR(e.perTerm)} <span className={s.each}>each</span>
            </span>
          </p>
          <p className={`${s.total} ${s.grand}`}>
            <span className={s.totalLabel}>Year total, 2027–28</span>
            <span className={s.totalSum} key={`c${e.year}`}>
              {formatINR(e.year)}
            </span>
          </p>
        </div>
        <p className={s.monthly}>
          Leaving out the one-time amounts, that is about <strong>{formatINR(e.monthly)}</strong> a month.
        </p>

        <table className={s.lines}>
          <caption className="vh">Breakdown of the estimate</caption>
          <thead>
            <tr>
              <th scope="col">What it is</th>
              <th scope="col">A term</th>
              <th scope="col">The year</th>
            </tr>
          </thead>
          <tbody>
            {lines.map((l) => (
              <tr key={l.label}>
                <th scope="row">{l.label}</th>
                <td>{l.term == null ? <span className={s.dash}>once</span> : formatINR(l.term)}</td>
                <td>{formatINR(l.year)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <th scope="row">Year total</th>
              <td />
              <td>{formatINR(e.year)}</td>
            </tr>
          </tfoot>
        </table>

        <div className={s.copyRow}>
          <button type="button" className="btn btnGhost" onClick={copy}>
            {copied === 'done' ? 'Copied to clipboard' : 'Copy this estimate'}
          </button>
          <p className={s.copyNote} role="status">
            {copied === 'done'
              ? 'Paste it into WhatsApp or your notes.'
              : copied === 'failed'
                ? 'Your browser did not allow copying. Select the table and copy it by hand.'
                : 'Your choices are remembered on this device only.'}
          </p>
        </div>

        <div className={s.incl}>
          <div>
            <h3>Tuition includes</h3>
            <ul className={s.yes}>
              {included.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
          </div>
          <div>
            <h3>You pay separately for</h3>
            <ul className={s.no}>
              {notIncluded.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
          </div>
        </div>
        <p className="demo">An estimate for a concept website. The school is fictional and no fee is collected here.</p>
      </section>
    </div>
  )
}
