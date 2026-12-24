import StartForm from '@/components/StartForm'
import s from '@/components/StartForm.module.css'

export const metadata = {
  title: 'Start free',
  description: 'Set up Pheri for your shop: one rider and 25 stops a round are free. This sign-up form is a demo.',
  alternates: { canonical: '/start/' },
}

export default function Page() {
  return (
    <div className={`wrap ${s.page}`}>
      <div>
        <h1>Plan tomorrow’s round tonight.</h1>
        <p className={s.lede}>One rider and 25 stops a round are free, with no card and no UPI mandate. Four things to fill in; the rest you set up inside.</p>
        <ol className={s.next}>
          <li>
            <span>Tonight</span>
            <p>You get a link on WhatsApp. Mark your shop on the map and add tomorrow’s stops, or paste them from a sheet.</p>
          </li>
          <li>
            <span>Tomorrow</span>
            <p>Press Plan. Send the list to your rider. See if he is back earlier than usual.</p>
          </li>
          <li>
            <span>In 14 days</span>
            <p>If you tried a paid plan and did nothing, the account goes back to the free one. Nothing is charged on its own.</p>
          </li>
        </ol>
      </div>
      <div className={s.panel}>
        <StartForm />
      </div>
    </div>
  )
}
