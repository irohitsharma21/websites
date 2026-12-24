import type { ReactNode } from 'react'
import { Mukta, Rozha_One } from 'next/font/google'
import { buildMetadata, buildViewport, jsonLd } from '@rohit/kit/seo'
import { SITE_URL } from '@/site'
import { brand } from '@/content/site'
import './globals.css'

const display = Rozha_One({ weight: '400', subsets: ['latin', 'devanagari'], display: 'swap', variable: '--font-display', adjustFontFallback: true })
const text = Mukta({ weight: ['400', '600'], subsets: ['latin'], display: 'swap', variable: '--font-text', adjustFontFallback: true })

export const metadata = buildMetadata({
  siteName: brand.name,
  title: 'Saleeqa · North Indian fine dining, Sunder Nagar, New Delhi',
  description:
    'Kebabs from the sigri, slow curries from the handi, breads from the tandoor. See the menu, watch the table being laid for each dish, and book a table in Sunder Nagar Market.',
  url: SITE_URL,
  ogImageAlt: 'A brass cover on a thali, on a peacock-green tablecloth, seen from above',
})
export const viewport = buildViewport('#0F4C45')

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-IN" className={`${display.variable} ${text.variable}`}>
      <body>
        {children}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={jsonLd({
            '@context': 'https://schema.org',
            '@type': 'Restaurant',
            name: brand.name,
            description: 'A concept website for a fictional restaurant.',
            servesCuisine: 'North Indian',
            address: { '@type': 'PostalAddress', streetAddress: 'Sunder Nagar Market', addressLocality: 'New Delhi', postalCode: '110003', addressCountry: 'IN' },
          })}
        />
      </body>
    </html>
  )
}
