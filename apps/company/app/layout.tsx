import type { ReactNode } from 'react'
import { Red_Hat_Display, Red_Hat_Text } from 'next/font/google'
import { buildMetadata, buildViewport, jsonLd } from '@rohit/kit/seo'
import { SITE_URL } from '@/site'
import { brand } from '@/content/site'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import ui from '@/components/ui.module.css'
import './globals.css'

const display = Red_Hat_Display({
  subsets: ['latin'],
  weight: 'variable',
  display: 'swap',
  variable: '--font-display',
  adjustFontFallback: true,
})
const text = Red_Hat_Text({
  subsets: ['latin'],
  weight: 'variable',
  display: 'swap',
  variable: '--font-text',
  adjustFontFallback: true,
})

export const metadata = buildMetadata({
  siteName: brand.group,
  title: 'Uttarpath Group: road freight, warehousing, cold chain and last mile across North India',
  description: brand.description,
  url: SITE_URL,
  ogImageAlt: 'Uttarpath Group network map from Amritsar to Varanasi',
})
export const viewport = { ...buildViewport('#ffffff'), colorScheme: 'light' as const }

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-IN" className={`${display.variable} ${text.variable}`}>
      <body>
        <a href="#main" className={ui.skip}>
          Skip to main content
        </a>
        <div className={ui.cols} aria-hidden="true">
          <div>
            {Array.from({ length: 12 }, (_, i) => (
              <i key={i} />
            ))}
          </div>
        </div>
        <Header />
        <main id="main">{children}</main>
        <Footer />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={jsonLd({
            '@context': 'https://schema.org',
            '@type': 'WebSite',
            name: brand.group,
            url: SITE_URL,
            description: 'Concept website for a fictional logistics group. ' + brand.description,
          })}
        />
      </body>
    </html>
  )
}
