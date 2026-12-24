// The share image is a screenshot of this route (scripts/og.mjs): 1200 × 630, nothing small.
// The picture is the site's own first screen; the words are set again here so they stay large.
import type { Metadata } from 'next'
import { project } from '@/content/project'
import s from './og.module.css'

export const metadata: Metadata = {
  title: 'Share image',
  robots: { index: false, follow: false },
}

export default function OgPage() {
  return (
    <main id="main" className={s.og} data-ground="photo">
      <h1 className={s.line}>Every lit window is a home you can still buy.</h1>
      <p className={s.by}>
        {project.developer}
        <span>Golf Course Extension Road, Gurugram</span>
      </p>
    </main>
  )
}
