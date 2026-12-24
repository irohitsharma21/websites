import Link from 'next/link'
import { formatINR } from '@rohit/kit/inr'
import { lamps, bySlug, TYPES } from '@/content/lamps'
import { shop } from '@/content/info'
import { LampTile, LampView } from '@/components/Lamp'
import { Poster } from '@/components/Poster'
import { Room } from '@/components/Room'
import { Arrow } from '@/components/icons'
import ui from '@/components/ui.module.css'
import s from './home.module.css'

const shelf = ['kansa', 'tokri', 'ghanti', 'surahi', 'jharokha', 'seedha'].map((x) => bySlug(x)!)
const face = { table: 'moti', floor: 'chaand', wall: 'taak', pendant: 'chatai' } as const
const where = { table: 'Bedside, console, desk', floor: 'Beside the sofa', wall: 'Either side of a bed', pendant: 'Over the dining table' } as const

export default function Home() {
  return (
    <>
      <Poster />

      <div className={s.band} aria-hidden="true">
        <p>peeli batti <b>means</b> the yellow light <i /> brass <i /> cane <i /> glass <i /> peeli batti <b>means</b> the yellow light</p>
      </div>

      <Room />

      <section className={s.block} aria-labelledby="shelf">
        <div className={s.head}>
          <h2 id="shelf">Six from the shelf.</h2>
          <Link href="/shop/" className={ui.textLink}>See all twelve <Arrow /></Link>
        </div>
        <div className={s.rail}>
          {shelf.map((l) => (
            <LampTile key={l.slug} lamp={l} sizes="(min-width: 900px) 30vw, 80vw" />
          ))}
        </div>
      </section>

      <section className={`night ${s.block} ${s.where}`} aria-labelledby="kinds">
        <h2 id="kinds" className={s.h2solo}>Where is it going?</h2>
        <ul className={s.kinds}>
          {TYPES.map((t) => {
            const list = lamps.filter((l) => l.type === t.id)
            const from = Math.min(...list.map((l) => l.price))
            return (
              <li key={t.id}>
                <Link href={`/shop/?type=${t.id}`}>
                  <span className={s.kindPic}><LampView lamp={bySlug(face[t.id])!} sizes="(min-width: 860px) 150px, 84px" /></span>
                  <span className={s.kindName}>{t.plural}</span>
                  <span className={s.kindWhere}>{where[t.id]} · <span className="num">{list.length} from {formatINR(from)}</span></span>
                  <Arrow />
                </Link>
              </li>
            )
          })}
        </ul>
      </section>

      <section className={`${s.block} ${s.made}`} aria-labelledby="made">
        <div className={s.madePic}>
          <LampView lamp={bySlug('tokri')!} sizes="(min-width: 860px) 46vw, 100vw" />
        </div>
        <div className={s.madeText}>
          <h2 id="made">Made where brass has always been made.</h2>
          <p>Metal turned and wired on Delhi Road, Moradabad. Cane woven in Bareilly. Opal glass blown in Firozabad.</p>
          <dl className={s.facts}>
            <div><dt>Leaves the workshop</dt><dd>In 2 working days</dd></div>
            <div><dt>Delivery</dt><dd>Free above {formatINR(shop.freeShippingFrom)}</dd></div>
            <div><dt>Returns</dt><dd>{shop.returnDays} days, 12-month warranty</dd></div>
            <div><dt>Bulb</dt><dd>Ordinary B22, unless the page says E27</dd></div>
          </dl>
          <Link href="/help/" className={ui.textLink}>Delivery, returns and bulbs <Arrow /></Link>
        </div>
      </section>
    </>
  )
}
