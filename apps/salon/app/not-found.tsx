import Link from 'next/link'
import { Footer, Header } from '@/components/Chrome'
import { stillRibbon } from '@/lib/strands'
import s from './not-found.module.css'

export const metadata = { title: 'Page not found' }

export default function NotFound() {
  const strands = stillRibbon(46, 800, 260, 404)
  return (
    <>
      <Header />
      <main className={s.main}>
        <svg className={s.art} viewBox="0 0 800 260" preserveAspectRatio="none" aria-hidden="true" focusable="false">
          {strands.map((p, i) => (
            <path key={i} d={p.d} stroke={p.c} strokeOpacity={p.o} strokeWidth={p.w} />
          ))}
        </svg>
        <h1>A loose end.</h1>
        <p>This page is not in the diary. It may have moved, or the link dropped a letter on the way here.</p>
        <div className={s.links}>
          <Link href="/" className={s.primary}>
            Back to booking
          </Link>
          <Link href="/prices/">See the price list</Link>
        </div>
      </main>
      <Footer />
    </>
  )
}
