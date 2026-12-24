import { Planner } from '../../components/plan/Planner'

export const metadata = {
  title: 'Plan a trip',
  description:
    'Build a Himalayan trek with Us Paar: choose the route, days, group size, month and extras, and see the day-by-day plan and the cost per person. Share it as a link or send it as an enquiry (demo).',
}

export default function PlanPage() {
  return (
    <main id="main">
      <Planner />
    </main>
  )
}
