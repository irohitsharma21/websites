import type { ReactNode } from 'react'
import { Bodoni_Moda, Jost } from 'next/font/google'
import { buildMetadata, buildViewport, jsonLd } from '@rohit/kit/seo'
import { SITE_URL } from '@/site'
import { Header } from '@/components/site/Header'
import { Footer } from '@/components/site/Footer'
import 'lenis/dist/lenis.css'
import { SmoothScroll } from '@rohit/kit/smooth-scroll'
import './globals.css'

const display = Bodoni_Moda({ subsets: ['latin'], weight: ['400', '500'], display: 'swap', variable: '--font-display', adjustFontFallback: true, fallback: ['Didot', 'Georgia', 'serif'] })
const text = Jost({ subsets: ['latin'], weight: ['400', '500'], display: 'swap', variable: '--font-text', adjustFontFallback: true, fallback: ['Avenir Next', 'Helvetica Neue', 'Arial', 'sans-serif'] })

export const metadata = buildMetadata({
  siteName: 'Ratti & Tola',
  title: 'Ratti & Tola · Rings made to order in C-Scheme, Jaipur',
  description:
    'A fine jewellery house in C-Scheme, Jaipur. Turn the ring by hand, choose the metal, stone, size and engraving, and see the price worked out line by line.',
  url: SITE_URL,
  ogImageAlt: 'A solitaire diamond ring in yellow gold on deep oxblood',
})
export const viewport = buildViewport('#2a0a10')

const structured = {
  '@context': 'https://schema.org',
  '@type': 'JewelryStore',
  name: 'Ratti & Tola',
  description: 'A concept website for a fictional jewellery house. Not a real business.',
  url: SITE_URL,
  address: { '@type': 'PostalAddress', addressLocality: 'Jaipur', addressRegion: 'Rajasthan', postalCode: '302001', addressCountry: 'IN', streetAddress: 'C-Scheme' },
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-IN" className={`${display.variable} ${text.variable}`}>
      <body>
        <a className="skip" href="#main">
          Skip to content
        </a>
        <SmoothScroll lerp={0.1}>
          <Header />
          {children}
          <Footer />
        </SmoothScroll>
        <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(structured)} />
      </body>
    </html>
  )
}
