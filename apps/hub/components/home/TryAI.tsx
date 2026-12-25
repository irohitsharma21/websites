import Link from 'next/link'
import { IconArrow } from '@/lib/icons'
import s from './TryAI.module.css'

// Three working demos. Each one is a made-up business and runs in the browser from fixed content.
const demos = [
  { href: '/demos/chat/', tone: 'lamp', kind: 'Chat assistant', line: 'Order a box of sweets from a shop that has shut for the night.', go: 'Try the chat demo' },
  { href: '/demos/voice/', tone: 'ember', kind: 'Voice agent', line: 'Press play and hear a restaurant’s phone take a table booking.', go: 'Hear a call' },
  { href: '/demos/documents/', tone: 'blue', kind: 'Ask your documents', line: 'Ask a question and see the exact lines the answer came from.', go: 'Ask the sample documents' },
]

export function TryAI() {
  return (
    <section id="try" data-dusk aria-labelledby="try-h" className={s.section}>
      <div className="wrap">
        <header className={s.head}>
          <h2 id="try-h">
            Try the AI <span>yourself</span>
          </h2>
          <p className={s.note}>Three demos you can use right now. The businesses are made up, and each demo runs in your browser from fixed content: no AI model is called and nothing is sent anywhere.</p>
        </header>
        <ul className={s.cards}>
          {demos.map((d, i) => (
            <li key={d.href}>
              <Link href={d.href} className={s.card} data-tone={d.tone}>
                <span className={s.no} aria-hidden="true">
                  0{i + 1}
                </span>
                <span className={s.kind}>{d.kind}</span>
                <span className={s.line}>{d.line}</span>
                <span className={s.go} data-clear>
                  {d.go}
                  <IconArrow />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
