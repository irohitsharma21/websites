import { formatINR } from '@rohit/kit/inr'
import PlanFinder from '@/components/PlanFinder'
import { plans, terms } from '@/content/gym'
import { Picture } from '@rohit/kit/picture'
import images from '@/content/images.json'
import s from '../inner.module.css'

export const metadata = { title: 'Plans and plan finder', description: 'Membership at Bhaar, Mohali, from ₹2,200 a month. Answer four questions and see the plan, the price and what your first month looks like.' }

export default function Page() {
  return (
    <>
      <section className="onCobalt">
        <div className={`wrap pagehead ${s.head}`}>
          <h1 className="display">Find your plan</h1>
          <p className="lede">Four questions. The answer changes as you go: a plan, what it costs, and what your first month here looks like.</p>
          <Picture img={images['kit/bell-yellow']} alt="" sizes="(min-width: 860px) 340px, 40vw" priority className={`${s.headPic} ${s.plans}`} />
        </div>
      </section>
      <section className={s.body}>
        <div className="wrap">
          <PlanFinder />
        </div>
      </section>
      <section className={s.band}>
        <div className="wrap">
          <h2 className="display2">Every plan, side by side</h2>
          <ul className={s.all}>
            {plans.map((p) => (
              <li key={p.id}>
                <div>
                  <h3>{p.name}</h3>
                  <p>{p.line}</p>
                </div>
                <ul>
                  {p.includes.map((i) => (
                    <li key={i} style={{ display: 'block', padding: '2px 0', border: 0 }}>{i}</li>
                  ))}
                </ul>
                <p className={s.p}>
                  <span className="num">{formatINR(p.price)}</span> <small>{p.per}</small>
                </p>
              </li>
            ))}
          </ul>
          <ul style={{ marginTop: 24, display: 'grid', gap: 6, maxWidth: '62ch' }}>
            {terms.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </div>
      </section>
    </>
  )
}
