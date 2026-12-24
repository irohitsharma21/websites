import { steps } from '@/content/site'
import s from './HowIWork.module.css'

export function HowIWork() {
  return (
    <section id="process" aria-labelledby="process-h" className={s.section}>
      <div className={`wrap ${s.grid}`}>
        <header className={s.head}>
          <h2 id="process-h">How I work, from the first call to launch</h2>
          <p className={s.lede}>
            The same six steps every time. How long each one takes depends on the size of the site and on how quickly the
            photos and text reach me, so I put dates in the written plan, not here.
          </p>
        </header>
        <ol className={s.steps}>
          {steps.map((st) => (
            <li key={st.title} className={s.step}>
              <h3 className={s.title}>{st.title}</h3>
              <p className={s.body}>{st.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
