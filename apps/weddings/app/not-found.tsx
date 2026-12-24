import Link from 'next/link'
import { Footer, Header } from '@/components/Chrome'
import { Canopy } from '@/components/Canopy'

export const metadata = { title: 'Page not found' }

export default function NotFound() {
  return (
    <>
      <Header />
      <main id="main" style={{ position: 'relative', minHeight: '78svh', display: 'flex', flexDirection: 'column' }}>
        <div className="trim" style={{ position: 'relative', zIndex: 2 }} />
        <Canopy fn="haldi" />
        <div style={{ position: 'relative', zIndex: 2, marginTop: 'auto', padding: 'clamp(190px, 28svh, 260px) var(--gutter) clamp(48px, 7vw, 96px)', maxWidth: '46em' }}>
          <h1 style={{ fontSize: 'clamp(40px, 8vw, 88px)', lineHeight: 0.98, letterSpacing: '-.02em', maxWidth: '8em' }}>This function isn’t on the card.</h1>
          <p style={{ marginTop: 20, maxWidth: '30em', color: 'var(--ink-2)' }}>
            The page you asked for does not exist, or the link was cut short. If someone sent you a budget plan, ask them to copy the whole link again.
          </p>
          <p style={{ display: 'flex', flexWrap: 'wrap', gap: '8px 26px', alignItems: 'center', marginTop: 26 }}>
            <Link className="btn" href="/">
              Back to the four functions
            </Link>
            <Link className="link" href="/plan/">
              Open the budget planner
            </Link>
          </p>
        </div>
      </main>
      <Footer />
    </>
  )
}
