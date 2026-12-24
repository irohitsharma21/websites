import Link from 'next/link'
import { Picture, type ImgEntry } from '@rohit/kit/picture'
import { formatINR } from '@rohit/kit/inr'
import images from '@/content/images.json'
import { CAFE } from '@/content/bakes'
import { Hero } from '@/components/Hero'
import { BakeSheet, Counter } from '@/components/Sheet'
import { Drift, Film } from '@/components/Scenes'
import s from './page.module.css'

const IMG = images as unknown as Record<string, ImgEntry>

export default function Home() {
  return (
    <main id="main">
      <Hero />
      <Drift />
      <Counter />
      <BakeSheet />
      <Film />

      <section id="cafe" className={s.cafe} aria-labelledby="cafe-h">
        <div className={s.cafeInner}>
          <div className={s.cafePic}>
            <Picture img={IMG['cut/chai']} alt="A steel tray of chai in small glasses" sizes="(min-width: 900px) 46vw, 96vw" placeholder="none" imgClassName={s.cut} />
          </div>
          <div className={s.cafeText}>
            <h2 id="cafe-h" className="display">
              Sit down with it.
            </h2>
            <p>
              Fourteen seats, two of them at the window on Rajpur Road. Chai is made in small pans all day, so it is never more than a few minutes old either. Come at four, when the puffs come out.
            </p>
            <dl className={s.prices}>
              {CAFE.map((c) => (
                <div key={c.name}>
                  <dt>
                    {c.name} <span>{c.note}</span>
                  </dt>
                  <dd>{formatINR(c.price)}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      <section className={s.cake} aria-labelledby="cake-h">
        <div className={s.cakePic}>
          <Picture img={IMG['cut/plum-cake']} alt="Two dark plum cakes in paper moulds, topped with almonds and cherries" sizes="(min-width: 900px) 48vw, 96vw" placeholder="none" imgClassName={s.cut} />
        </div>
        <div className={s.cakeText}>
          <h2 id="cake-h" className="display">
            Whole cakes need a day.
          </h2>
          <p>
            Plum cake is baked to order: dark, with soaked raisins, orange peel and almonds. {formatINR(520)} for 500 g. Tell us today and it is ready from 12 noon tomorrow, boxed and tied.
          </p>
          <Link href="/pre-order/" className="btn">
            Order a cake for tomorrow
          </Link>
        </div>
      </section>

      <section id="visit" className={s.visit} aria-labelledby="visit-h">
        <h2 id="visit-h" className="display">
          Find us on Rajpur Road.
        </h2>
        <div className={s.visitGrid}>
          <table className={s.hours}>
            <caption>The day, every day of the week</caption>
            <tbody>
              <tr>
                <th scope="row">Oven is stoked</th>
                <td>4:30 am</td>
              </tr>
              <tr>
                <th scope="row">First batch out</th>
                <td>6:00 am</td>
              </tr>
              <tr>
                <th scope="row">Shutter up</th>
                <td>7:00 am</td>
              </tr>
              <tr>
                <th scope="row">Last batch out</th>
                <td>5:30 pm</td>
              </tr>
              <tr>
                <th scope="row">Last pickup</th>
                <td>8:30 pm</td>
              </tr>
              <tr>
                <th scope="row">Shutter down</th>
                <td>9:00 pm</td>
              </tr>
            </tbody>
          </table>
          <div className={s.where}>
            <p className={s.addr}>
              Pehli Khep
              <br />
              Rajpur Road, Dehradun
              <br />
              Uttarakhand 248001
            </p>
            <p>
              Counter phone <strong>+91 135 555 0112</strong>
            </p>
            <p>Walk in, or pre-order and we keep yours aside from the batch. Pay at the counter when you collect: cash, card or UPI.</p>
            <Link className="btn" href="/pre-order/">
              Pre-order for pickup
            </Link>
          </div>
        </div>
      </section>
    </main>
  )
}
