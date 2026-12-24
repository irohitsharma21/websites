import type { ReactNode } from 'react'
import { Parkinsans } from 'next/font/google'
import { buildMetadata, buildViewport, jsonLd } from '@rohit/kit/seo'
import { SITE_URL } from '@/site'
import { school } from '@/content/school'
import './globals.css'

const parkinsans = Parkinsans({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-p',
  // next/font has no metrics for Parkinsans, so the tuned fallback is written by hand in globals.css.
  adjustFontFallback: false,
  fallback: ['Parkinsans Fallback', 'Arial', 'sans-serif'],
})

export const metadata = buildMetadata({
  siteName: school.name,
  title: 'Sheesham Grove School, Meerut · Admissions open for 2027–28, Nursery to Class 9',
  description:
    'Day school in Shastri Nagar, Meerut, Nursery to Class 10, with an evening coaching centre for Classes 6 to 10. Fees, timings, bus zones and admission dates answered on the first screen.',
  url: SITE_URL,
  ogImageAlt: 'Sheesham Grove School, Shastri Nagar, Meerut',
})
export const viewport = buildViewport('#bfe3ff')

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-IN" className={parkinsans.variable}>
      <body>
        {children}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={jsonLd({
            '@context': 'https://schema.org',
            '@type': 'WebSite',
            name: school.name,
            url: SITE_URL,
            description: 'Concept website for a fictional school, designed and built by Rohit Sharma.',
          })}
        />
      </body>
    </html>
  )
}
