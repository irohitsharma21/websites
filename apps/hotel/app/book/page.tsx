import type { Metadata } from 'next'
import SiteHeader from '../../components/SiteHeader'
import SiteFooter from '../../components/SiteFooter'
import Booking from '../../components/booking/Booking'

export const metadata: Metadata = {
  title: 'Book a stay',
  description: 'Choose a room and your nights at Aath Pehar, near Mukteshwar. Night-by-night tariffs, meal plans and estimated GST, shown before you send anything. A demo booking: nothing is sent.',
  alternates: { canonical: '/book/' },
}

export default function BookPage() {
  return (
    <>
      <SiteHeader variant="page" />
      <main id="main">
        <Booking />
      </main>
      <SiteFooter />
    </>
  )
}
