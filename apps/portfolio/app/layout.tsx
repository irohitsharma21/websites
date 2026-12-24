import type { ReactNode } from 'react'
import { Schibsted_Grotesk } from 'next/font/google'
import { buildMetadata, buildViewport, jsonLd } from '@rohit/kit/seo'
import { SITE_URL } from '../site'
import { person } from '../content/site'
import Chrome from '../components/Chrome'
import './globals.css'

const sans = Schibsted_Grotesk({
  subsets: ['latin', 'latin-ext'],
  weight: 'variable',
  display: 'swap',
  variable: '--font-sans',
  adjustFontFallback: true,
  fallback: ['Helvetica Neue', 'Arial', 'sans-serif'],
})

export const metadata = buildMetadata({
  siteName: person.name,
  title: 'Ira Dhanoa: documentary and portrait photographer, Landour',
  description:
    'Four series and one contact sheet of 32 frames: hill towns out of season, hands at work, the hours before a wedding, and still lifes. A concept portfolio; the pictures are credited stock.',
  url: SITE_URL,
  ogImageAlt: 'Ira Dhanoa, photographer: a strip of colour frames on black',
})
export const viewport = buildViewport('#0a0a0a')

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-IN" className={sans.variable}>
      <body>
        <a className="skip" href="#main">Skip to the pictures</a>
        <Chrome>{children}</Chrome>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={jsonLd({
            '@context': 'https://schema.org',
            '@type': 'WebSite',
            name: person.name,
            url: SITE_URL,
            description: 'Concept portfolio for a fictional photographer. Photographs are credited stock.',
          })}
        />
      </body>
    </html>
  )
}
