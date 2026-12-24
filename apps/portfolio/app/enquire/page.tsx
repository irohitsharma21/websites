import type { Metadata } from 'next'
import Banner from '../../components/Banner'
import EnquiryForm from '../../components/EnquiryForm'
import Strip from '../../components/Strip'
import { person } from '../../content/site'
import p from '../page.module.css'
import e from './enquire.module.css'

export const metadata: Metadata = {
  title: 'Enquire',
  description: 'Ask Ira Dhanoa about a wedding, a portrait sitting or an assignment. A demo form on a concept site: nothing is sent.',
}

export default function Enquire() {
  return (
    <>
    <Banner id="before-07" word="Ask her" size={22.4} pos="50% 40%" />
    <div className={p.page}>
      <p className={p.title}>Tell her the date, the place and who will be there.</p>
      <div className={e.cols}>
        <EnquiryForm />
        <aside className={e.side} aria-label="Other ways to reach her">
          <Strip ids={['before-02', 'table-01']} label="Two frames from the sheet" />
          <dl className={e.facts}>
            <div>
              <dt>Studio</dt>
              <dd>{person.address}</dd>
            </div>
            <div>
              <dt>Telephone</dt>
              <dd className={e.tel}>{person.phone}</dd>
            </div>
            <div>
              <dt>Replies</dt>
              <dd>Within two working days. On assignment days, in the evening.</dd>
            </div>
            <div>
              <dt>Booked so far</dt>
              <dd>November and early December 2027 are full. February to April is open.</dd>
            </div>
          </dl>
        </aside>
      </div>
    </div>
    </>
  )
}
