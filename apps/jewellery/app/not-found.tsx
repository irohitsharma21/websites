import Link from 'next/link'

export const metadata = { title: 'Page not found' }

export default function NotFound() {
  return (
    <main id="main" style={{ minHeight: '82svh', display: 'grid', alignContent: 'center', justifyItems: 'start', gap: 20, padding: '140px var(--gutter) 80px' }}>
      <p className="num" style={{ fontSize: 'clamp(96px, 22vw, 260px)', lineHeight: 0.8, color: 'var(--metal)', letterSpacing: '-0.04em' }}>
        404
      </p>
      <h1 style={{ fontSize: 'clamp(32px, 5vw, 64px)', lineHeight: 1, maxWidth: '14ch' }}>This page slipped off the tray.</h1>
      <p style={{ color: 'var(--ivory-2)', maxWidth: '40ch' }}>The link is broken or the page has moved. The ring is still where you left it.</p>
      <Link href="/" className="go">
        Back to the ring
      </Link>
      <Link href="/make/" className="go">
        Make yours
      </Link>
    </main>
  )
}
