import Booking from '@/components/Booking'
import Care from '@/components/Care'
import Hero from '@/components/Hero'
import Visit from '@/components/Visit'
import { Footer, Header } from '@/components/Chrome'
import { business } from '@/content/salon'
import s from './page.module.css'

export default function Home() {
  return (
    <>
      <a className="skip" href="#what">
        Skip to booking
      </a>
      <Header over />
      <main>
        <Hero />
        <noscript>
          <p className={s.noscript}>The booking below needs JavaScript. Without it, call the desk on {business.phone} and we will write you in.</p>
        </noscript>

        <Booking />

        <Care />

        <Visit />
      </main>
      <Footer clearBar />
    </>
  )
}
