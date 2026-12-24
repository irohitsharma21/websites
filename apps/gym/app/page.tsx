import Link from 'next/link'
import { formatINR } from '@rohit/kit/inr'
import Arrow from '@/components/Arrow'
import Land from '@/components/Land'
import LoadStage from '@/components/LoadStage'
import Today from '@/components/Today'
import { coaches, gym, kit, plans, rules, terms } from '@/content/gym'
import s from './page.module.css'

export default function Home() {
  return (
    <>
      <section className={`${s.hero} onCobalt`}>
        <LoadStage
          intro={
            <>
              <h1 className={s.h1}>Bhaar means load.</h1>
              <p className={s.sub}>A strength gym in Phase 7, Mohali. Eight racks, twenty barbells, and a coach watching every working set.</p>
            </>
          }
          outro={
            <>
              <p>Add plates and the word carries them. Press on the bar and let go.</p>
              <Link href="/trial/" className="btn chalk">
                Book a free trial <Arrow />
              </Link>
            </>
          }
        />
      </section>

      <section className={s.sec}>
        <div className="wrap">
          <div className={s.head}>
            <Land as="h2" className="display">What is on the floor</Land>
            <p className="lede">No treadmills facing a television, no machines with a queue. This is everything we own, and it is enough to get anybody strong.</p>
          </div>
          <ul className={s.kit}>
            {kit.map((k) => (
              <li key={k.what} className={s.kitRow}>
                <Land kind="stretch" className={`${s.kitN} num`}>{k.n}</Land>
                <p className={s.kitWhat}>{k.what}</p>
                <p className={s.kitNote}>{k.note}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className={`${s.sec} onCobalt`}>
        <div className={`wrap ${s.two}`}>
          <div className={s.head}>
            <Land as="h2" className="display">Today</Land>
            <p className="lede">Classes are small, six to ten people, and coached from the first warm-up set. Members can use any free rack while a class runs.</p>
          </div>
          <Today />
        </div>
      </section>

      <section className={s.sec}>
        <div className="wrap">
          <div className={s.head}>
            <Land as="h2" className="display">What it costs</Land>
            <p className="lede">Four monthly plans and one beginner course. The price on the wall is the price you pay.</p>
          </div>
          <ul className={s.plans}>
            {plans.map((p) => (
              <li key={p.id} className={s.plan}>
                <h3 className="display2">{p.name}</h3>
                <p className={s.planLine}>{p.line}</p>
                <p className={s.price}>
                  <span className="num">{formatINR(p.price)}</span> <small>{p.per}</small>
                </p>
              </li>
            ))}
          </ul>
          <div className={s.after}>
            <ul className={s.terms}>
              {terms.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
            <Link href="/plans/" className="btn">
              Find my plan in four questions <Arrow />
            </Link>
          </div>
        </div>
      </section>

      <section className={`${s.sec} ${s.rulesSec}`}>
        <div className="wrap">
          <Land as="h2" className={`display2 ${s.rulesH}`}>House rules</Land>
          <ol className={s.rules}>
            {rules.map((r, i) => (
              <li key={r}>
                <Land className="display" delay={i * 40}>{r}</Land>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className={s.sec}>
        <div className={`wrap ${s.two}`}>
          <div className={s.head}>
            <Land as="h2" className="display">Who coaches</Land>
            <p className="lede">Four coaches, all of whom still train here. One of them is on the floor every hour a class runs.</p>
          </div>
          <ul className={s.coaches}>
            {coaches.map((c) => (
              <li key={c.id}>
                <h3 className="display2">{c.name}</h3>
                <p>
                  <strong>{c.role}.</strong> {c.line}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className={`${s.sec} ${s.last} onCobalt`}>
        <div className={`wrap ${s.lastIn}`}>
          <Land as="h2" className="display">Your first session is free.</Land>
          <div className={s.lastSide}>
            <p className="lede">
              Come to any class, or ask for a walk round and a go under an empty bar. {gym.locality}, open from <span className="num">5:30 am</span>.
            </p>
            <Link href="/trial/" className="btn chalk">
              Book a free trial <Arrow />
            </Link>
          </div>
        </div>
      </section>
    </>
  )
}
