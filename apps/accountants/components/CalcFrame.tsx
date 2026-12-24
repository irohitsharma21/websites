import type { ReactNode } from 'react'
import Link from 'next/link'
import { Shell } from './Shell'
import s from './CalcFrame.module.css'

const tabs = [
  { key: 'gst', href: '/calculators/gst/', label: 'GST' },
  { key: 'emi', href: '/calculators/emi/', label: 'EMI' },
  { key: 'sip', href: '/calculators/sip/', label: 'SIP' },
] as const

export function CalcFrame({ current, title, lede, children }: { current: 'gst' | 'emi' | 'sip'; title: string; lede: string; children: ReactNode }) {
  return (
    <Shell current="calculators">
      <div className={s.wrap}>
        <div className={s.band}>
        <nav className={s.tabs} aria-label="Calculators" data-noprint>
          {tabs.map((t) => (
            <Link key={t.key} href={t.href} className={s.tab} aria-current={t.key === current ? 'page' : undefined}>
              {t.label}
            </Link>
          ))}
        </nav>
        <header className={s.head}>
          <h1 className={s.h1}>{title}</h1>
          <p className={s.lede}>{lede}</p>
        </header>
        </div>
        {children}
        <p className={s.disclaimer}>For illustration. A calculator cannot see your whole position: speak to a chartered accountant before you act on a figure. This is a concept website; the firm is fictional.</p>
      </div>
    </Shell>
  )
}
