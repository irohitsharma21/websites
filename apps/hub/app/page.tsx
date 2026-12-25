import { owner } from '@rohit/kit/owner'
import type { ImgEntry } from '@rohit/kit/picture'
import { Street, type Shop } from '@/components/street/Street'
import { SampleList } from '@/components/SampleList'
import { Services } from '@/components/home/Services'
import { HowIWork } from '@/components/home/HowIWork'
import { About } from '@/components/home/About'
import { Contact } from '@/components/home/Contact'
import { TryAI } from '@/components/home/TryAI'
import { WaPill } from '@/components/home/WaPill'
import { appSamples, conceptCount, img, listed, samples, sectors, waLink, websites } from '@/content/catalog'
import streetJson from '@/content/street.json'
import s from './page.module.css'

interface StreetData {
  px: number
  height: number
  base?: number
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
    const sample = websites.find((x) => x.shop === t.slug)
    const off = img(`street/off/${t.slug}`)
    const on = img(`street/on/${t.slug}`)
    // the studio's own shop closes the street: not a sample, it leads to the About section
    if (t.slug === 'rohit' && off && on)
      return [{ slug: 'rohit', name: owner.brand, type: 'Websites, chatbots, voice agents', pitch: 'The last shop is ours. Tell us what yours sells, and we will tell you what we would build for it.', real: false, own: true, url: waLink(), w: t.w, off, on, spill: img(`street/spill/${t.slug}`) }]
    if (!sample || !off || !on) return []
    return [{ slug: sample.slug, name: sample.name, type: sample.businessType, pitch: sample.pitch, real: sample.status === 'real', url: sample.url, w: t.w, off, on, spill: img(`street/spill/${t.slug}`) }]
  })
  const stripW = shops.reduce((n, x) => n + x.w, 0) + 2 * street.cap
  // street furniture in the foreground, spread along the strip (it moves a little faster than the shops)
  const plan: [string, number][] = [['cycle', 0.06], ['lamp', 0.17], ['postbox', 0.29], ['lamp', 0.42], ['planters', 0.53], ['lamp', 0.66], ['cycle', 0.78], ['lamp', 0.9], ['postbox', 1.0], ['lamp', 1.1]]
  const sprites = plan.flatMap(([name, at]) => {
    const sp = street.sprites.find((x) => x.name === name)
    const image = img(`street/fg/${name}`)
    if (!sp || !image || shops.length < 3) return []
    return [{ name, img: image as ImgEntry, w: sp.w, x: Math.round(street.cap + at * stripW * 1.05) }]
  })
  const groups = sectors
    .map((sec) => ({ title: sec.title, items: listed.filter((x) => x.sector === sec.id && x.category === 'websites').map((x) => ({ slug: x.slug, label: x.status === 'real' ? `${x.businessType} (real work)` : x.businessType })) }))
    .filter((g) => g.items.length)
  const many = conceptCount >= 6 && shops.length >= 4
  const hasReal = samples.some((x) => x.status === 'real')
  return (
    <>
      <Street
        shops={shops}
        capLeft={img('street/off/cap-left')}
        capRight={img('street/off/cap-right')}
        capW={street.cap}
        H={street.height}
        base={street.base ?? street.height}
        ground={street.ground}
        spillW={street.spill}
        sprites={sprites}
        line={many ? ['Every shop', 'on this street', 'is a website', 'we built.'] : ['Websites that', 'bring you', 'bookings, orders', 'and calls.']}
        lede={`${owner.brand} is a studio in ${owner.city}, led by AI engineer ${owner.name}. Find the shop closest to your business and open it.`}
        brand={owner.brand}
        contact={{ wa: waLink(), tel: owner.phoneHref, mail: owner.emailHref }}
        groups={groups}
      />
      <main id="main">
        <section id="samples" className={s.samples} aria-labelledby="samples-h" data-dusk>
          <div className="wrap">
            <div className={s.samplesHead}>
              <h2 id="samples-h">
                {samples.length > 1 ? (
                  <>
                    <span className={s.count}>{websites.length}</span> websites{appSamples.length === 1 ? ' and an app' : ''}. Pick the one closest to yours.
                  </>
                ) : (
                  'The samples'
                )}
              </h2>
              <p>
                Each one opens in full, ready to use. The businesses are fictional: these are concepts we designed and built to show our work{hasReal ? ', except the one marked “Real work”.' : '.'}
              </p>
            </div>
            <SampleList />
          </div>
        </section>
        <Services />
        <TryAI />
        <HowIWork />
        <About />
        <Contact />
      </main>
      <WaPill href={waLink()} />
    </>
  )
}
