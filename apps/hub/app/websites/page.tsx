import type { Metadata } from 'next'
import { conceptCount, samples } from '@/content/catalog'
import { SiteHeader } from '@/components/SiteHeader'
import { SampleList } from '@/components/SampleList'
import s from './page.module.css'

export const metadata: Metadata = {
  title: 'All samples',
  description:
    'Every sample website by Rohit Sharma in one plain list. Find the one closest to your business and open it as a full website.',
  alternates: { canonical: '/websites/' },
}

export default function AllSamples() {
  const hasReal = samples.some((x) => x.status === 'real')
  return (
    <>
      <SiteHeader current="/websites/" />
      <main id="main" className={s.main}>
        <div className={`wrap ${s.intro}`}>
          <h1 className={s.h1}>Every sample, in one list.</h1>
          <div className={s.words}>
            <p className={s.lede}>Pick the one closest to your business. Each opens as a full website in a new tab.</p>
            <p className={s.note}>
              {conceptCount > 0
                ? 'The businesses are fictional: these are concepts I designed and built to show what I would make for you.'
                : 'More samples are being added to this list as they are finished.'}
              {hasReal && conceptCount > 0 ? ' The one marked “Real work” is my own site.' : ''}
            </p>
          </div>
        </div>
        <div className="wrap">
          <SampleList />
        </div>
      </main>
    </>
  )
}
