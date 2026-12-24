'use client'
import { useLocalState } from '@rohit/kit/storage'
import { documents, type DocFor } from '@/content/school'
import s from './admissions.module.css'

type Stage = 'pre' | 'c1' | 'c2plus'
interface Saved {
  stage: Stage
  sibling: boolean
  done: string[]
}
const stages: { id: Stage; label: string }[] = [
  { id: 'pre', label: 'Nursery to UKG' },
  { id: 'c1', label: 'Class 1' },
  { id: 'c2plus', label: 'Classes 2 to 9' },
]
function needed(f: DocFor, st: Saved): boolean {
  if (f === 'all') return true
  if (f === 'pre') return st.stage === 'pre'
  if (f === 'c1') return st.stage !== 'pre'
  if (f === 'c2plus') return st.stage === 'c2plus'
  return st.sibling
}

export function Checklist() {
  const [st, setSt] = useLocalState<Saved>('sgs-docs-v1', { stage: 'pre', sibling: false, done: [] })
  const list = documents.filter((d) => needed(d.for, st))
  const ready = list.filter((d) => st.done.includes(d.id)).length
  const all = ready === list.length
  const toggle = (id: string) =>
    setSt((p) => ({ ...p, done: p.done.includes(id) ? p.done.filter((x) => x !== id) : [...p.done, id] }))

  return (
    <div className={s.check}>
      <div className={s.checkPick} role="group" aria-label="Applying for">
        {stages.map((x) => (
          <button
            key={x.id}
            type="button"
            className={s.seg}
            aria-pressed={st.stage === x.id}
            onClick={() => setSt((p) => ({ ...p, stage: x.id }))}
          >
            {x.label}
          </button>
        ))}
      </div>
      <label className={s.tick}>
        <input type="checkbox" checked={st.sibling} onChange={(e) => setSt((p) => ({ ...p, sibling: e.target.checked }))} />
        <span className={s.box} aria-hidden="true" />
        <span>A brother or sister already studies here</span>
      </label>

      <div className={s.progress} aria-live="polite">
        <p>
          <strong>
            {ready} of {list.length}
          </strong>{' '}
          {all ? 'ready. Put them in one folder and bring them with the form.' : 'ready'}
        </p>
        <div className={s.meter} aria-hidden="true">
          <span style={{ transform: `scaleX(${list.length ? ready / list.length : 0})` }} data-full={all || undefined} />
        </div>
      </div>

      <ul className={s.docs}>
        {list.map((d) => {
          const on = st.done.includes(d.id)
          return (
            <li key={d.id}>
              <label className={s.doc} data-on={on || undefined}>
                <input type="checkbox" checked={on} onChange={() => toggle(d.id)} />
                <span className={s.box} aria-hidden="true" />
                <span className={s.docText}>
                  <span className={s.docLabel}>{d.label}</span>
                  <span className={s.docDetail}>{d.detail}</span>
                </span>
              </label>
            </li>
          )
        })}
      </ul>
      <div className={s.checkEnd}>
        <button type="button" className={s.clear} onClick={() => setSt((p) => ({ ...p, done: [] }))} disabled={st.done.length === 0}>
          Clear all ticks
        </button>
        <p className="demo">Ticks are kept on this device only. Nothing is uploaded.</p>
      </div>
    </div>
  )
}
