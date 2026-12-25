import Link from 'next/link'
import { appSamples, chatSamples, mediaFor, samples, visibleCategories, waLink } from '@/content/catalog'
import { kb, kbOptions } from '@/content/kb'
import { services } from '@/content/site'
import { IconArrow, IconChat } from '@/lib/icons'
import { AppDemo, CallDemo, CareDemo, ChatDemo, FlowDemo, SiteDemo } from './Demos'
import s from './Services.module.css'

/** A working demo to try, under the service it belongs to. */
const demoFor: Record<string, { href: string; label: string }> = {
  chatbots: { href: '/demos/chat/', label: 'Try the chat demo' },
  'voice-agents': { href: '/demos/voice/', label: 'Hear a call' },
  automation: { href: '/demos/documents/', label: 'Ask the sample documents' },
}
const tones: Record<string, string> = { websites: 'night', apps: 'blue', chatbots: 'lamp', 'voice-agents': 'ember', automation: 'green', care: 'paper' }

export function Services() {
  const withSamples = new Set(visibleCategories.map((c) => c.id))
  // the laptop and the phone show real first screens of four very different samples
  const shots = ['restaurant', 'store', 'gym', 'hotel'].flatMap((slug) => {
    const x = samples.find((y) => y.slug === slug)
    const m = x && mediaFor(x)
    return x && m?.desktop ? [{ name: x.name, desk: { ...m.desktop, blur: '' }, phone: m.phone && { ...m.phone, blur: '' } }] : []
  })
  return (
    <section id="services" data-dusk aria-labelledby="services-h" className={s.section}>
      <div className="wrap">
        <header className={s.head}>
          <h2 id="services-h">What I build</h2>
          <p className={s.lede}>Six things, on their own or together, all by one person.</p>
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
                {sv.id === 'apps' && appSamples.length > 0 && (
                  <p className={s.tryOn}>
                    <strong>Try a working one:</strong>
                    {appSamples.map((x) => (
                      <a key={x.slug} href={x.url} target="_blank" rel="noopener">
                        {x.name}
                        <span className="vh"> (opens in a new tab)</span>
                      </a>
                    ))}
                  </p>
                )}
                {sv.id === 'chatbots' && chatSamples.length > 0 && (
                  <p className={s.tryOn}>
                    <strong>Website assistants working on these samples:</strong>
                    {chatSamples.map((x) => (
                      <a key={x.slug} href={x.url} target="_blank" rel="noopener">
                        {x.name}
                        <span className="vh"> (opens in a new tab)</span>
                      </a>
                    ))}
                  </p>
                )}
                {demoFor[sv.id] && (
                  <Link href={demoFor[sv.id].href} className={s.more}>
                    {demoFor[sv.id].label}
                    <IconArrow />
                  </Link>
                )}
                <p className={s.askRow}>
                  <a className={s.ask} href={waLink()} target="_blank" rel="noopener">
                    <IconChat />
                    Ask on WhatsApp
                    <span className="vh">
                      : {sv.title} (opens in a new tab)
                    </span>
                  </a>
                </p>
              </div>
              <div className={s.thing}>
                {sv.id === 'websites' ? (
                  shots.length ? <SiteDemo shots={shots} /> : null
                ) : sv.id === 'chatbots' ? (
                  <ChatDemo kb={kb} options={kbOptions} whatsapp={waLink()} />
                ) : sv.id === 'voice-agents' ? (
                  <CallDemo />
                ) : sv.id === 'apps' ? (
                  <AppDemo />
                ) : sv.id === 'automation' ? (
                  <FlowDemo />
                ) : (
                  <CareDemo />
                )}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
