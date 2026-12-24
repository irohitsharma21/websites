import type { ReactNode } from 'react'
import { Bagel_Fat_One, Hanken_Grotesk } from 'next/font/google'
import { buildMetadata, buildViewport, jsonLd } from '@rohit/kit/seo'
import { SITE_URL } from '@/site'
import { ClockProvider } from '@/components/clock'
import { Footer, Header } from '@/components/Chrome'
import './globals.css'

const display = Bagel_Fat_One({ weight: '400', subsets: ['latin'], display: 'swap', variable: '--font-display', adjustFontFallback: true })
const text = Hanken_Grotesk({ subsets: ['latin', 'latin-ext'], display: 'swap', variable: '--font-text', adjustFontFallback: true })

export const metadata = buildMetadata({
  siteName: 'Pehli Khep',
  title: 'Pehli Khep — bakery and café, Rajpur Road, Dehradun',
  description:
    'Bread, puffs, rusks and cakes baked in batches through the day. The page follows the clock in India and shows what has just come out of the oven. Pre-order for pickup.',
  url: SITE_URL,
  ogImageAlt: 'Pehli Khep, a bakery and café on Rajpur Road, Dehradun',
})
export const viewport = buildViewport('#3a1d12')

// Sets day or night colours before the first paint, from the time in India, so the page never flashes.
const lit = `(function(){try{var d=new Date(Date.now()+19800000),m=d.getUTCHours()*60+d.getUTCMinutes();document.documentElement.setAttribute('data-lit',m>=360&&m<1260?'1':'0')}catch(e){}})()`

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-IN" className={`${display.variable} ${text.variable}`} data-lit="1" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: lit }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={jsonLd({
            '@context': 'https://schema.org',
            '@type': 'Bakery',
            name: 'Pehli Khep',
            description: 'Concept website for a fictional bakery and café.',
            address: { '@type': 'PostalAddress', streetAddress: 'Rajpur Road', addressLocality: 'Dehradun', addressRegion: 'Uttarakhand', postalCode: '248001', addressCountry: 'IN' },
            openingHours: 'Mo-Su 07:00-21:00',
            url: SITE_URL,
          })}
        />
      </head>
      <body>
        <a className="skip" href="#main">
          Skip to the page
        </a>
        <ClockProvider>
          <Header />
          {children}
          <Footer />
        </ClockProvider>
      </body>
    </html>
  )
}
