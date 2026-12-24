import Link from 'next/link'
import { groupIN } from '@rohit/kit/inr'
import Arrow from '@/components/Arrow'
import Land from '@/components/Land'
import LoadStage from '@/components/LoadStage'
import Marquee from '@/components/Marquee'
import Today from '@/components/Today'
import { coaches, gym, kit, plans, rules, terms } from '@/content/gym'
import s from './page.module.css'

export default function Home() {
  return (
    <>
      <LoadStage
        intro={
          <>
            <h1 className={s.h1}>Bhaar means load.</h1>
            <p className={s.sub}>Strength gym · Phase 7, Mohali</p>
          </>
        }
        outro={
          <Link href="/trial/" className="btn signal">
            Book a free trial <Arrow />
          </Link>
        }
      />

      <Marquee />

      <section className={`${s.sec} ${s.dark}`}>
        <div className="wrap">
          <div className={s.head}>
            <Land as="h2" className="display">On the floor today</Land>
            <p className="lede">Six to ten people a class, coached from the first warm-up set. Pick one to try it free.</p>
          </div>
          <Today />
        </div>
      </section>

      <section className={`${s.sec} ${s.blue}`}>
        <div className="wrap">
          <Land as="h2" className={`display ${s.priceH}`}>What it costs</Land>
          <ul className={s.plans}>
            {plans.map((p) => (
              <li key={p.id} className={s.plan}>
                <p className={s.price}>
                  <span className={s.rs}>₹</span>
                  <Land kind="stretch" as="span" className={`${s.fig} num`}>{groupIN(p.price)}</Land>
                </p>
                <div className={s.planText}>
                  <p className={s.per}>{p.per}</p>
                  <h3 className="display2">{p.name}</h3>
                  <p>{p.line}</p>
                </div>
              </li>
            ))}
          </ul>
          <div className={s.after}>
            <ul className={s.terms}>
              {terms.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
            <Link href="/plans/" className="btn ink">
              Find my plan in four questions <Arrow />
            </Link>
          </div>
        </div>
      </section>

      <section className={`${s.sec} ${s.dark}`}>
        <div className={s.floor}>
          <div className={`wrap ${s.floorH}`}>
            <Land as="h2" className="display">What is on the floor</Land>
          </div>
          <img className={s.floorBar} src="/floor-bar.webp" width={1920} height={660} loading="lazy" decoding="async" alt="A steel barbell loaded with black 20 kg Bhaar plates" />
          <div className={`wrap ${s.floorP}`}>
            <p className="lede">No treadmills facing a television, no machines with a queue. This is everything we own.</p>
          </div>
        </div>
        <ul className={s.kit}>
          {kit.map((k) => (
            <li key={k.what} className={s.kitItem}>
              <Land kind="stretch" className={`${s.kitN} num`}>{k.n}</Land>
              <p className={s.kitWhat}>{k.what}</p>
              <p className={s.kitNote}>{k.note}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className={`${s.sec} ${s.rulesSec}`}>
        <div className="wrap">
          <Land as="h2" className={`display2 ${s.rulesH}`}>House rules</Land>
          <ol className={s.rules}>
            {rules.map((r, i) => (
              <li key={r}>
                <Land className={`display ${s.rule}`} delay={i * 40}>{r}</Land>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className={`${s.sec} ${s.dark}`}>
        <div className={`wrap ${s.two}`}>
          <div className={s.head}>
            <Land as="h2" className="display">Who coaches</Land>
            <p className="lede">Four coaches, all of whom still train here. One is on the floor every hour a class runs.</p>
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

      <section className={`${s.sec} ${s.blue} ${s.last}`}>
        <div className={`wrap ${s.lastIn}`}>
          <Land as="h2" className={`display ${s.lastH}`}>Your first session is free.</Land>
          <div className={s.lastSide}>
            <p className="lede">
              Come to any class, or ask for a walk round and a go under an empty bar. {gym.locality}, open from <span className="num">5:30 am</span>.
            </p>
            <Link href="/trial/" className="btn signal">
              Book a free trial <Arrow />
            </Link>
          </div>
        </div>
      </section>
    </>
  )
}
