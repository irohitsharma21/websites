import type { Metadata } from 'next'
import { owner } from '@rohit/kit/owner'
import { conceptCount, samples } from '@/content/catalog'
import { SiteHeader } from '@/components/SiteHeader'
import { SampleList } from '@/components/SampleList'
import s from './page.module.css'

export const metadata: Metadata = {
  title: 'All samples',
  description: `Every sample website by ${owner.brand} on one wall. Find the one closest to your business and open it as a full website.`,
  alternates: { canonical: '/websites/' },
}

export default function AllSamples() {
  const hasReal = samples.some((x) => x.status === 'real')
  return (
    <>
      <SiteHeader current="/websites/" />
      <main id="main" className={s.main} data-dusk>
        <div className={s.intro}>
          <h1 className={s.h1}>
            Every sample, <span>lit up.</span>
          </h1>
          <p className={s.note}>
            Pick the one closest to your business and open it.{' '}
            {conceptCount > 0
              ? 'The businesses are fictional: these are concepts we designed and built to show what we would make for you.'
              : 'More samples are being added as they are finished.'}
            {hasReal && conceptCount > 0 ? ' The one marked “Real work” is a real, live site.' : ''}
          </p>
        </div>
        <div className={s.wallWrap}>
          <SampleList wide />
        </div>
      </main>
    </>
  )
}
