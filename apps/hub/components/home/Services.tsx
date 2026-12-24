import Link from 'next/link'
import { allSamples, img, samples, visibleCategories } from '@/content/catalog'
import { services } from '@/content/site'
import { IconArrow } from '@/lib/icons'
import { CallDemo, ChatDemo, FlowDemo, SiteDemo } from './Demos'
import s from './Services.module.css'

const tones: Record<string, string> = { websites: 'night', chatbots: 'lamp', 'voice-agents': 'ember', 'end-to-end': 'green' }

export function Services() {
  const withSamples = new Set(visibleCategories.map((c) => c.id))
  // three shopfronts for the laptop: samples that are on show first, then any that have been rendered
  const seen = new Set<string>()
  const shots = [...samples, ...allSamples]
    .filter((x) => (seen.has(x.shop) ? false : (seen.add(x.shop), true)))
    .flatMap((x) => {
      const image = img(`street/on/${x.shop}`)
      return image ? [{ img: image, name: x.shop }] : []
    })
    .slice(0, 3)
  return (
    <section id="services" data-dusk aria-labelledby="services-h" className={s.section}>
      <div className="wrap">
        <header className={s.head}>
          <h2 id="services-h">What I build</h2>
          <p className={s.lede}>Four things, on their own or together, all by one person.</p>
        </header>
        <ul className={s.stack}>
          {services.map((sv, i) => (
            <li key={sv.id} className={s.panel} data-tone={tones[sv.id] ?? 'night'} style={{ ['--i' as string]: i }}>
              <div className={s.words}>
                <h3 className={s.name}>{sv.title}</h3>
                <div className={s.lines}>
                  {sv.body.map((line) => (
                    <p key={line}>{line}</p>
                  ))}
                </div>
                <p className={s.good}>
                  <strong>Good for </strong>
                  {sv.goodFor}
                </p>
                {sv.category && withSamples.has(sv.category) ? (
                  <Link href="/websites/" className={s.more}>
                    See the samples
                    <IconArrow />
                  </Link>
                ) : null}
              </div>
              <div className={s.thing}>
                {sv.id === 'websites' ? (
                  shots.length ? <SiteDemo shots={shots} /> : null
                ) : sv.id === 'chatbots' ? (
                  <ChatDemo />
                ) : sv.id === 'voice-agents' ? (
                  <CallDemo />
                ) : (
                  <FlowDemo />
                )}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
