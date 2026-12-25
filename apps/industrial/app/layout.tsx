import type { ReactNode } from 'react'
import { Barlow, Barlow_Condensed } from 'next/font/google'
import { buildMetadata, buildViewport, jsonLd } from '@rohit/kit/seo'
import { SITE_URL } from '@/site'
import { Header } from '@/components/Header'
import { Footer } from '@/components/Footer'
import { CompareTray } from '@/components/Lists'
import './globals.css'

const cond = Barlow_Condensed({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  display: 'swap',
  variable: '--font-cond',
  adjustFontFallback: true,
  fallback: ['Arial Narrow', 'sans-serif'],
})
const text = Barlow({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  display: 'swap',
  variable: '--font-text',
  adjustFontFallback: true,
  fallback: ['system-ui', 'Arial', 'sans-serif'],
})

export const metadata = buildMetadata({
  siteName: 'Varpal Valves',
  title: 'Varpal Valves · Industrial valves, DN 15 to DN 600 · Jalandhar',
  description:
    'Gate, globe, check, ball and butterfly valves and Y-strainers in bronze, cast iron, ductile iron, cast steel and forged steel. Filter the catalogue, compare series and build a quote request list.',
  url: SITE_URL,
  ogImageAlt: 'Varpal Valves: sectional drawing of a cast steel gate valve',
})
export const viewport = buildViewport('#14171a')

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-IN" className={`${cond.variable} ${text.variable}`}>
      <body>
        <a className="skip" href="#main">
          Skip to content
        </a>
        <Header />
        <main id="main" tabIndex={-1}>
          {children}
        </main>
        <Footer />
        <CompareTray />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={jsonLd({
            '@context': 'https://schema.org',
            '@type': 'Organization',
            name: 'Varpal Valves',
            description: 'Concept website for a fictional manufacturer and exporter of industrial valves.',
            url: SITE_URL,
            address: { '@type': 'PostalAddress', streetAddress: 'Focal Point Industrial Area', addressLocality: 'Jalandhar', addressRegion: 'Punjab', postalCode: '144004', addressCountry: 'IN' },
          })}
        />
      </body>
    </html>
  )
}
