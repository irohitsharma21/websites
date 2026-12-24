import type { Metadata } from 'next'
import { Finder } from '@/components/finder/Finder'
import { totals, formatCr } from '@/content/homes'
import { project } from '@/content/project'
import s from './page.module.css'

export const metadata: Metadata = {
  title: 'Find a home: all 89, with prices and availability',
  description: `Every home in Surmai on one chart: ${totals.available} available today, from ${formatCr(totals.availableFrom)}. Filter by size, facing, floor and budget, open any plan, and share the exact home.`,
  alternates: { canonical: '/residences/' },
}

export default function ResidencesPage() {
  return (
    <main id="main" data-ground="paper" className={s.page}>
      <div className={`wrap ${s.intro}`}>
        <h1 className={s.h1}>All {project.homes} homes, floor by floor</h1>
        <p className={s.lede}>
          <span className="fig">{totals.available}</span> can be bought today. A lit window is available, an outlined one is on hold, a dark one is sold. Prices are in crore, for the home with its car parks.
        </p>
      </div>
      <Finder />
    </main>
  )
}
