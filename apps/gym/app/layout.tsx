import type { ReactNode } from 'react'
import { Anybody } from 'next/font/google'
import { buildMetadata, buildViewport, jsonLd } from '@rohit/kit/seo'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import { gym } from '@/content/gym'
import { SITE_URL } from '@/site'
import './globals.css'

const anybody = Anybody({ subsets: ['latin', 'latin-ext'], axes: ['wdth'], display: 'swap', variable: '--font-anybody' })

export const metadata = buildMetadata({
  siteName: gym.name,
  title: 'Bhaar · Strength gym in Phase 7, Mohali',
  description: 'Barbell training, powerlifting and coached classes in Phase 7, Mohali. Eight racks, twenty bars, coaches on the floor. See the timetable, find a plan, book a free trial.',
  url: SITE_URL,
  ogImageAlt: 'Bhaar, a strength gym in Mohali: the word BHAAR under a loaded barbell',
})
export const viewport = buildViewport('#1F3BFF')

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-IN" className={anybody.variable}>
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <Header />
        <main id="main">{children}</main>
        <Footer />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={jsonLd({ '@context': 'https://schema.org', '@type': 'ExerciseGym', name: gym.full, description: 'Concept website for a fictional strength gym.', address: gym.address, url: SITE_URL })}
        />
      </body>
    </html>
  )
}
