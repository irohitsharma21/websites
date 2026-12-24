import { EnquiryForm } from '@/components/DemoForms'
import ui from '@/components/ui.module.css'
import { brand } from '@/content/site'
import s from './contact.module.css'

export const metadata = {
  title: 'Contact and freight enquiry',
  description: 'Send Uttarpath Group a freight enquiry: the lane, the load and how often it moves. Head office on Mathura Road, Faridabad.',
}

export default function Contact() {
  return (
    <>
      <section className={`${ui.frame} ${ui.pageTop}`}>
        <h1 className={ui.h1}>Tell us the lane and the load.</h1>
        <p className={ui.lede}>The branch nearest your pickup point replies with a rate and a transit time within one working day.</p>
      </section>
      <section className={`${ui.frame} ${s.wrap}`}>
        <div className={ui.grid}>
          <div className={s.form}>
            <h2 className={ui.h3}>Freight enquiry</h2>
            <EnquiryForm />
          </div>
          <aside className={s.side} aria-label="Head office">
            <h2 className={ui.h3}>Head office</h2>
            <dl>
              <div>
                <dt>Address</dt>
                <dd>
                  {brand.group}
                  <br />
                  {brand.address}
                </dd>
              </div>
              <div>
                <dt>Telephone</dt>
                <dd>{brand.phone}</dd>
              </div>
              <div>
                <dt>Office hours</dt>
                <dd>{brand.hours}</dd>
              </div>
              <div>
                <dt>Hub gate</dt>
                <dd>Open all night for booked vehicles. Unbooked pickups are accepted until 6:00 pm.</dd>
              </div>
            </dl>
            <p className={s.fine}>This is a concept website for a fictional company, so the address and telephone number above are not real.</p>
          </aside>
        </div>
      </section>
    </>
  )
}
