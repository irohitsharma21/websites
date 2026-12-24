import { Booking } from '@/components/Booking'
import { Obj } from '@/components/Obj'
import { T } from '@/components/T'
import p from '../inner.module.css'

export const metadata = {
  title: 'Find a doctor and book a time',
  description: 'Choose your problem, see the right doctor and fee, pick a free time. Demo booking: nothing is sent.',
}

export default function BookPage() {
  return (
    <div className={`wrap ${p.page}`}>
      <header className={`${p.pageHead} ${p.headBook}`}>
        <h1>
          <T en="Find a doctor and book a time" hi="डॉक्टर खोजें और समय बुक करें" />
        </h1>
        <p className={p.bookIntro}>
          <T
            en="Four short steps. You pay at the clinic, not here. This website is a demo, so no real appointment is made."
            hi="चार छोटे चरण। भुगतान क्लिनिक में होता है, यहाँ नहीं। यह वेबसाइट एक डेमो है, इसलिए असली अपॉइंटमेंट नहीं बनती।"
          />
        </p>
        <Obj id="book" sizes="(min-width: 900px) 22rem, 34vw" className={p.headArt} priority />
      </header>
      <Booking />
    </div>
  )
}
