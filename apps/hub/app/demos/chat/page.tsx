import type { Metadata } from 'next'
import Link from 'next/link'
import { owner } from '@rohit/kit/owner'
import { waLink } from '@/content/catalog'
import { SiteHeader } from '@/components/SiteHeader'
import { IconBack, IconChat } from '@/lib/icons'
import { ChatDemo } from '@/components/demos/chat/ChatDemo'
import s from '@/components/demos/chat/chat.module.css'

export const metadata: Metadata = {
  title: 'Chat assistant demo: a shop that answers after closing',
  description: `Try a chat assistant for a made-up sweet shop: ask timings and prices, order a box, change or cancel it, or ask for a person, and watch the owner’s screen update. A demo by ${owner.brand} of what we set up on WhatsApp.`,
  alternates: { canonical: '/demos/chat/' },
}

const TICKER = ['Kal khule ho?', 'Kaju katli kitne ki?', '1 kg pack kar do', 'Shop kahan hai?', 'Can I change the time?', 'Kisi se baat karni hai']

export default function ChatDemoPage() {
  return (
    <>
      <SiteHeader />
      <main id="main" className={s.main} data-dusk>
        <section className={s.hero}>
          <div className={s.band} aria-hidden="true">
            <div className={s.bandRun}>
              {[...TICKER, ...TICKER].map((t, i) => (
                <span key={i}>{t}</span>
              ))}
            </div>
          </div>
          <div className={s.inner}>
            <div className={s.head}>
              <p className={s.kicker}>Demo · chat assistant on WhatsApp</p>
              <h1 className={s.h1}>
                <span>Shutter</span> <span>down.</span> <span>Still</span> <span>answering.</span>
              </h1>
              <p className={s.lead}>It is late, the shop is shut, and a customer wants a box of sweets for tomorrow. Be that customer. Watch the owner&rsquo;s screen fill in by itself.</p>
              <ol className={s.try}>
                <li>
                  <span>
                    Tap <b>Order a box</b> and finish the order.
                  </span>
                </li>
                <li>
                  <span>
                    Then <b>change the time</b>, or <b>cancel</b> it.
                  </span>
                </li>
                <li>
                  <span>
                    Ask for <b>a person</b>. Then ask something odd.
                  </span>
                </li>
              </ol>
              <p className={s.honest}>
                <strong>Demo</strong>
                Do Taar Mithai is a made-up shop. This page runs in your browser from a fixed set of answers: no AI model is called and nothing is sent anywhere. The real one is connected to your WhatsApp number and your own prices, timings and answers.
              </p>
            </div>
            <ChatDemo />
          </div>
        </section>

        <section className={s.does} aria-labelledby="does-h">
          <div className="wrap">
            <h2 id="does-h" className={s.doesH}>
              What it does for a shop
            </h2>
            <ul className={s.three}>
              <li>
                <div className={s.mini} aria-hidden="true">
                  <span>Kal khule ho?</span>
                  <span>Yes, 9 am to 9 pm.</span>
                </div>
                <h3>Answers when you can&rsquo;t</h3>
                <p>Late at night, on a holiday, in the middle of the rush. The same right answer every time.</p>
              </li>
              <li>
                <div className={s.mini} aria-hidden="true">
                  <span>1 kg kaju katli, kal 6 baje</span>
                  <span>Booked. What name on the box?</span>
                </div>
                <h3>Takes the order properly</h3>
                <p>Item, day, time, name. You get one clean line, not twenty messages to read.</p>
              </li>
              <li>
                <div className={s.mini} aria-hidden="true">
                  <span>Kisi se baat karni hai</span>
                  <span>Sure. Passing you to the shop.</span>
                </div>
                <h3>Knows when to call you</h3>
                <p>If it does not know, it says so and hands the chat to you. It never makes up an answer.</p>
              </li>
            </ul>
          </div>
        </section>

        <section className={s.cta} aria-labelledby="cta-h">
          <div className={`wrap ${s.ctaIn}`}>
            <h2 id="cta-h" className={s.ctaH}>
              Put this on <span>your shop&rsquo;s number.</span>
            </h2>
            <p className={s.ctaP}>Send us your price list and timings. We will tell you what the assistant can answer for your business, and what should still come to you.</p>
            <div className={s.ctaBtns}>
              <a className="btn" href={waLink()} target="_blank" rel="noopener">
                <IconChat />
                WhatsApp us
              </a>
              <Link className="btn btn--line" href="/">
                <IconBack />
                Back to the street
              </Link>
            </div>
          </div>
        </section>
      </main>
    </>
  )
}
