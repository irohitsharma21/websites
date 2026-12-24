import { clinic, problems } from '@/content/data'
import { Mark, ProblemIcon } from '@/components/Icons'
import s from './og.module.css'

export const metadata = { title: 'Share image', robots: { index: false, follow: false } }

// 1200 × 630 layout that scripts/og.mjs photographs into public/og.jpg.
export default function Og() {
  return (
    <div className={s.card}>
      <div className={s.left}>
        <p className={s.brand}>
          <Mark size={64} />
          <span>
            {clinic.name.en}
            <span lang="hi">{clinic.name.hi}</span>
          </span>
        </p>
        <p className={s.q}>What is the trouble today?</p>
        <p className={s.qHi} lang="hi">
          आज क्या तकलीफ़ है?
        </p>
        <p className={s.where}>
          Multi-speciality clinic
          <br />
          Indirapuram, Ghaziabad
        </p>
      </div>
      <ul className={s.tiles}>
        {problems.filter((p) => ['fever', 'sugar', 'knee', 'child', 'tooth'].includes(p.id)).map((p, i) => (
          <li key={p.id}>
            <span>
              <ProblemIcon id={p.id} />
            </span>
            {i % 2 ? <span lang="hi">{p.label.hi}</span> : p.label.en}
          </li>
        ))}
      </ul>
    </div>
  )
}
