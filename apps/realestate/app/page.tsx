import Hero from '@/components/hero/Hero'
import Homes from '@/components/home/Homes'
import Levels from '@/components/home/Levels'
import Location from '@/components/home/Location'
import VisitBand from '@/components/home/VisitBand'

export default function Home() {
  return (
    <main id="main">
      <Hero />
      <Homes />
      <Levels />
      <div id="location">
        <Location />
      </div>
      <VisitBand />
    </main>
  )
}
