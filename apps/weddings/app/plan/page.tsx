import type { Metadata } from 'next'
import { Footer, Header } from '@/components/Chrome'
import Planner from '@/components/Planner'

export const metadata: Metadata = {
  title: 'Budget planner',
  description: 'Estimate a wedding budget by function, guests, city and style. Adjust each line and share the plan as a link. Estimates only.',
  alternates: { canonical: '/plan/' },
}

export default function PlanPage() {
  return (
    <div className="pad-sticky">
      <Header />
      <div className="trim" />
      <main id="main">
        <Planner />
      </main>
      <Footer />
    </div>
  )
}
