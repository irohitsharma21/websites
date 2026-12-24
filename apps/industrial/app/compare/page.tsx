import type { Metadata } from 'next'
import { CompareView } from '@/components/CompareView'
import s from '../inner.module.css'

export const metadata: Metadata = {
  title: 'Compare series',
  description: 'Compare up to four Varpal valve series side by side, with the rows that differ marked.',
  alternates: { canonical: '/compare/' },
}

export default function ComparePage() {
  return (
    <div className={`wrap ${s.page}`}>
      <header className={s.top}>
        <h1>Compare series</h1>
        <p>Up to four series side by side. Rows where they differ are marked in yellow.</p>
      </header>
      <CompareView />
    </div>
  )
}
