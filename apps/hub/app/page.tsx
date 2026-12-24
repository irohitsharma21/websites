import { owner } from '@rohit/kit/owner'
import type { ImgEntry } from '@rohit/kit/picture'
import { Street, type Shop } from '@/components/street/Street'
import { SampleList } from '@/components/SampleList'
import { Services } from '@/components/home/Services'
import { HowIWork } from '@/components/home/HowIWork'
import { About } from '@/components/home/About'
import { Contact } from '@/components/home/Contact'
import { conceptCount, img, listed, samples, sectors, waLink } from '@/content/catalog'
import streetJson from '@/content/street.json'
import s from './page.module.css'

interface StreetData {
  px: number
  height: number
  ground: number
  spill: number
  cap: number
  tiles: { slug: string; w: number }[]
  sprites: { name: string; w: number; h: number }[]
}
const street = streetJson as StreetData

export default function Home() {
  // shops in street order, only for samples that are visible and have their shopfront rendered
  const shops: Shop[] = street.tiles.flatMap((t) => {
    const sample = samples.find((x) => x.shop === t.slug)
    const off = img(`street/off/${t.slug}`)
    const on = img(`street/on/${t.slug}`)
    if (!sample || !off || !on) return []
    return [{ slug: sample.slug, name: sample.name, type: sample.businessType, pitch: sample.pitch, real: sample.status === 'real', url: sample.url, w: t.w, off, on, spill: img(`street/spill/${t.slug}`) }]
  })
  const stripW = shops.reduce((n, x) => n + x.w, 0) + 2 * street.cap
  // street furniture in the foreground, spread along the strip (it moves a little faster than the shops)
  const plan: [string, number][] = [['lamp', 0.02], ['cycle', 0.1], ['tree', 0.2], ['lamp', 0.33], ['postbox', 0.4], ['pole', 0.5], ['planters', 0.58], ['lamp', 0.66], ['tree', 0.8], ['lamp', 0.93], ['pole', 1.04], ['lamp', 1.12]]
  const sprites = plan.flatMap(([name, at]) => {
    const sp = street.sprites.find((x) => x.name === name)
    const image = img(`street/fg/${name}`)
    if (!sp || !image || shops.length < 3) return []
    return [{ name, img: image as ImgEntry, w: sp.w, x: Math.round(street.cap + at * stripW * 1.05) }]
  })
  const groups = sectors
    .map((sec) => ({ title: sec.title, items: listed.filter((x) => x.sector === sec.id).map((x) => ({ slug: x.slug, label: x.status === 'real' ? `${x.businessType} (real work)` : x.businessType })) }))
    .filter((g) => g.items.length)
  const many = conceptCount >= 6
  return (
    <>
      <Street
        shops={shops}
        capLeft={img('street/off/cap-left')}
        capRight={img('street/off/cap-right')}
        capW={street.cap}
        H={street.height}
        ground={street.ground}
        spillW={street.spill}
        sprites={sprites}
        headline={many && shops.length ? 'Every shop on this street is a website I built.' : 'Websites that bring your business bookings, orders and calls.'}
        lede={
          many && shops.length
            ? 'I’m Rohit, an AI engineer in Noida. Find the shop closest to your business and open it.'
            : shops.length
              ? 'I’m Rohit, an AI engineer in Noida. Each shop below is a finished sample website: open the one closest to your business.'
              : 'I’m Rohit, an AI engineer in Noida. Every sample below is a finished website: open the one closest to your business.'
        }
        contact={{ wa: waLink(), tel: owner.phoneHref, mail: owner.emailHref }}
        groups={groups}
      />
      <main id="main">
        <section id="samples" className={s.samples} aria-labelledby="samples-h">
          <div className="wrap">
            <div className={s.samplesHead}>
              <h2 id="samples-h">{samples.length > 1 ? `All ${samples.length} samples, in one list` : 'The samples'}</h2>
              <p>
                Pick the one closest to your business. Each opens as a full website in a new tab. The businesses are fictional: these are concepts I designed and built to show my work
                {samples.some((x) => x.status === 'real') ? ', except my own portfolio, which is real.' : '.'}
              </p>
            </div>
            <SampleList />
          </div>
        </section>
        <Services />
        <HowIWork />
        <About />
        <Contact />
      </main>
    </>
  )
}
