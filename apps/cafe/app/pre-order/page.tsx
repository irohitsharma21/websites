import type { Metadata } from 'next'
import { Order } from '@/components/Order'
import { Tray } from '@/components/Tray'
import s from './page.module.css'

export const metadata: Metadata = {
  title: 'Pre-order for pickup',
  description: 'Choose a pickup time, add bakes that will be out of the oven by then, and collect from the counter on Rajpur Road. A demo: nothing is sent.',
  alternates: { canonical: '/pre-order/' },
}

export default function PreOrder() {
  return (
    <main id="main" className={s.page}>
      <header className={s.head}>
        <h1 className="display">Kept aside, from the batch you choose.</h1>
        <Tray priority bake="mixed" done={1} sizes="(min-width: 900px) 170px, 90px" className={s.tray} />
        <p>Pick a time, and the page shows which batch each thing will come from. Pay when you collect.</p>
      </header>
      <Order />
    </main>
  )
}
