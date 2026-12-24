import Link from 'next/link'
import { formatINR } from '@rohit/kit/inr'
import { lamps, bySlug, TYPES } from '@/content/lamps'
import { shop } from '@/content/info'
import { LampTile } from '@/components/Lamp'
import { HeroLamp, LitLine } from '@/components/Hero'
import { Arrow } from '@/components/icons'
import ui from '@/components/ui.module.css'
import s from './home.module.css'

const shelf = ['kansa', 'tokri', 'ghanti', 'surahi', 'jharokha', 'seedha'].map((x) => bySlug(x)!)

export default function Home() {
  return (
    <>
      <section className={s.hero}>
        <div className={s.heroText}>
          <h1>Switch on the yellow light.</h1>
          <p>
            Brass, cane and glass lamps, made on Delhi Road in Moradabad and sent anywhere in India. Every lamp in this shop has a switch. Go on, try one.
          </p>
          <LitLine />
        </div>
        <div className={s.heroLamps}>
          <HeroLamp lamp={bySlug('chatai')!} main />
          <HeroLamp lamp={bySlug('moti')!} />
        </div>
      </section>

      <section className={s.block} aria-labelledby="shelf">
        <div className={s.head}>
          <h2 id="shelf">Twelve lamps. Six are on this shelf.</h2>
          <Link href="/shop/" className={ui.textLink}>See all twelve <Arrow /></Link>
        </div>
        <div className={s.grid}>
          {shelf.map((l) => (
            <LampTile key={l.slug} lamp={l} />
          ))}
        </div>
      </section>

      <section className={s.block} aria-labelledby="kinds">
        <h2 id="kinds" className={s.h2solo}>Where is it going?</h2>
        <ul className={s.kinds}>
          {TYPES.map((t) => {
            const list = lamps.filter((l) => l.type === t.id)
            const from = Math.min(...list.map((l) => l.price))
            const where = { table: 'On a bedside, a console, a desk', floor: 'Beside the sofa or the reading chair', wall: 'Either side of a bed, in a passage', pendant: 'Over the dining table or a corner' }[t.id]
            return (
              <li key={t.id}>
                <Link href={`/shop/?type=${t.id}`}>
                  <span className={s.kindName}>{t.plural}</span>
                  <span className={s.kindWhere}>{where}</span>
                  <span className={`${s.kindFrom} num`}>{list.length} from {formatINR(from)}</span>
                  <Arrow />
                </Link>
              </li>
            )
          })}
        </ul>
      </section>

      <section className={`${s.block} ${s.shop}`} aria-labelledby="made">
        <h2 id="made">Made where brass has always been made.</h2>
        <div className={s.prose}>
          <p>
            Moradabad has turned, spun and engraved brass for some four hundred years. Our workshop on Delhi Road does the metalwork and the wiring. The cane is woven by two families in Bareilly, and the opal globes are blown in Firozabad, three hours down the road.
          </p>
          <p>
            Every lamp is wired with a braided cotton cord, tested for an hour with a bulb in it, and packed by the person who assembled it. Holders are the ordinary B22 bayonet unless the page says otherwise, so the bulb from your corner shop fits.
          </p>
        </div>
        <dl className={s.facts}>
          <div><dt>Leaves the workshop</dt><dd>In 2 working days if it is in stock. Made-to-order finishes take 12.</dd></div>
          <div><dt>Delivery</dt><dd>Free above {formatINR(shop.freeShippingFrom)}, otherwise {formatINR(shop.shipping)}. 2–8 days by PIN code.</dd></div>
          <div><dt>If you change your mind</dt><dd>{shop.returnDays} days to send it back. 12-month warranty on holder, wiring and switch.</dd></div>
        </dl>
        <Link href="/help/" className={ui.textLink}>Delivery, returns and bulb fitting <Arrow /></Link>
      </section>
    </>
  )
}
