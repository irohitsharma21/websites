'use client'
import { formatINR } from '@rohit/kit/inr'
import s from './coins.module.css'

export type CoinKind = 'tuition' | 'bus' | 'coaching' | 'annual' | 'once'
export interface TermStack {
  label: string
  when: string
  total: number
  parts: { kind: CoinKind; amount: number }[]
}
const COIN = 2000
const names: Record<CoinKind, string> = {
  tuition: 'Tuition',
  bus: 'Bus',
  coaching: 'Coaching',
  annual: 'Activities and exams',
  once: 'One-time, at admission',
}

/** The fee as three stacks of coins, one per term. One coin is ₹2,000; colours show what it pays for. */
export function CoinStacks({ terms }: { terms: TermStack[] }) {
  const used = new Set<CoinKind>()
  const stacks = terms.map((t) => {
    const coins: CoinKind[] = []
    for (const p of t.parts) {
      const n = Math.round(p.amount / COIN)
      if (n > 0) used.add(p.kind)
      for (let i = 0; i < n; i++) coins.push(p.kind)
    }
    return { ...t, coins }
  })
  return (
    <figure className={s.wrap}>
      <div className={s.stacks} aria-hidden="true">
        {stacks.map((t) => (
          <div key={t.label} className={s.col}>
            <div className={s.stack} style={{ height: 26 + t.coins.length * 8 }}>
              {t.coins.map((k, i) => (
                <span key={i} className={s.coin} data-kind={k} style={{ bottom: i * 8, animationDelay: `${i * 22}ms`, zIndex: i }} />
              ))}
            </div>
            <p className={s.sum} key={t.total}>
              {formatINR(t.total)}
            </p>
            <p className={s.label}>
              <strong>{t.label}</strong> {t.when}
            </p>
          </div>
        ))}
      </div>
      <figcaption className={s.legend}>
        <span className={s.unit}>One coin is {formatINR(COIN)}.</span>
        {(Object.keys(names) as CoinKind[])
          .filter((k) => used.has(k))
          .map((k) => (
            <span key={k} className={s.key} data-kind={k}>
              {names[k]}
            </span>
          ))}
      </figcaption>
    </figure>
  )
}
