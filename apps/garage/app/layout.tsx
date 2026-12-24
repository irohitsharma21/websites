import type { ReactNode } from 'react'
import { Saira, Saira_Extra_Condensed } from 'next/font/google'
import { buildMetadata, buildViewport, jsonLd } from '@rohit/kit/seo'
import { SITE_URL } from '@/site'
import { business } from '@/content/services'
import { Header } from '@/components/Header'
import { Footer } from '@/components/Footer'
import { Smooth } from '@/components/Smooth'
import 'lenis/dist/lenis.css'
import './globals.css'

const display = Saira_Extra_Condensed({
  subsets: ['latin'],
  weight: ['600', '800'],
  display: 'swap',
  variable: '--font-display',
  adjustFontFallback: true,
  fallback: ['Arial Narrow', 'Helvetica Neue', 'Arial', 'sans-serif'],
})
const text = Saira({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-text',
  adjustFontFallback: true,
  fallback: ['Helvetica Neue', 'Arial', 'sans-serif'],
})

export const metadata = buildMetadata({
  siteName: business.name,
  title: 'Girari Garage, Sector 63, Noida · Every part has a price',
  description:
    'Car servicing, brakes, suspension, tyres, alloy repair and detailing in Sector 63, Noida. Take one wheel corner apart on screen, see what each job costs for your car, build an estimate and pick a bay slot.',
  url: SITE_URL,
  ogImageAlt: 'A wheel corner taken apart on a workshop floor: tyre, alloy, brake disc, red caliper, hub, knuckle, strut and lower arm',
})
export const viewport = buildViewport('#15181a')

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-IN" className={`${display.variable} ${text.variable}`}>
      <body>
        <a className="skip" href="#main">
          Skip to content
        </a>
        <Smooth>
          <Header />
          {children}
          <Footer />
        </Smooth>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={jsonLd({
            '@context': 'https://schema.org',
            '@type': 'AutoRepair',
            name: business.name,
            description: 'Concept website for a fictional car garage and detailing studio.',
            address: { '@type': 'PostalAddress', addressLocality: 'Noida', addressRegion: 'Uttar Pradesh', postalCode: '201301', addressCountry: 'IN' },
            url: SITE_URL,
          })}
        />
      </body>
    </html>
  )
}
