import Link from 'next/link'
import { Picture, type ImgEntry } from '@rohit/kit/picture'
import { formatINR } from '@rohit/kit/inr'
import images from '@/content/images.json'
import { CAFE } from '@/content/bakes'
import { Hero } from '@/components/Hero'
import { BakeSheet, Counter } from '@/components/Sheet'
import s from './page.module.css'

const IMG = images as unknown as Record<string, ImgEntry>

export default function Home() {
  return (
    <main id="main">
      <Hero />
      <BakeSheet />
      <Counter />

      <section id="cafe" className={s.cafe} aria-labelledby="cafe-h">
        <div className={s.cafeInner}>
          <div className={s.cafePic}>
            <Picture img={IMG['bakes/chai']} alt="A steel tray of chai in small glasses" sizes="(min-width: 900px) 44vw, 92vw" imgClassName={s.fill} />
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

      <section className={s.pair} aria-label="How we bake">
        <article className={s.story}>
          <div className={s.storyPic}>
            <Picture img={IMG['bakes/oven']} alt="A tray being pulled out of a hot oven with a cloth" sizes="(min-width: 900px) 46vw, 92vw" imgClassName={s.fill} />
          </div>
          <h2 className="display">Small batches, eleven times a day.</h2>
          <p>
            A big bakery bakes once before dawn and sells it till night. We bake four trays at a time and light the oven again when the counter runs low. It is more work. It is also why your puff is hot.
          </p>
          <p>Bread that is left at nine is sliced and baked a second time. That is tomorrow’s rusk.</p>
        </article>
        <article className={s.story}>
          <div className={s.storyPic}>
            <Picture img={IMG['bakes/plum-cake']} alt="Two dark plum cakes in paper moulds, topped with almonds and cherries" sizes="(min-width: 900px) 46vw, 92vw" imgClassName={s.fill} />
          </div>
          <h2 className="display">Whole cakes need a day.</h2>
          <p>
            Plum cake is baked to order: dark, with soaked raisins, orange peel and almonds, {formatINR(520)} for 500 g. Tell us today and it is ready from 12 noon tomorrow, boxed and tied.
          </p>
          <p>
            <Link href="/pre-order/" className={s.textLink}>
              Order a cake for tomorrow
            </Link>
          </p>
        </article>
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
                <th scope="row">Oven is lit</th>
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
