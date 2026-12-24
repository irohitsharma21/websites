import type { ReactNode } from 'react'
import { Archivo } from 'next/font/google'
import { buildMetadata, buildViewport, jsonLd } from '@rohit/kit/seo'
import { SITE_URL } from '@/site'
import { Header } from '@/components/site/Header'
import { Footer } from '@/components/site/Footer'
import { AssistantLauncher } from '@/components/assistant/Launcher'
import { project } from '@/content/project'
import './globals.css'

// One variable file carries every width and weight the site uses.
const archivo = Archivo({
  subsets: ['latin', 'latin-ext'],
  axes: ['wdth'],
  display: 'swap',
  variable: '--font-archivo',
  adjustFontFallback: true,
  fallback: ['Helvetica Neue', 'Arial', 'sans-serif'],
})

export const metadata = buildMetadata({
  siteName: 'Surmai',
  title: 'Surmai by Dehleez Estates · 89 homes on Golf Course Extension Road, Gurugram',
  description:
    'One tower of 89 homes in Sector 65, Gurugram: three to a floor, 3 and 4 BHK and two full-floor sky residences. See the drawing under the photograph, open any floor plan and check which homes are available.',
  url: SITE_URL,
  ogImageAlt: 'Surmai, a residential tower in Gurugram, at dusk',
})
export const viewport = buildViewport('#0b2a4a')

const structured = {
  '@context': 'https://schema.org',
  '@type': 'ApartmentComplex',
  name: project.fullName,
  description: 'A concept website for a fictional residential tower. Not a real project.',
  url: SITE_URL,
  address: {
    '@type': 'PostalAddress',
    streetAddress: 'Sector 65, Golf Course Extension Road',
    addressLocality: 'Gurugram',
    addressRegion: 'Haryana',
    postalCode: '122102',
    addressCountry: 'IN',
  },
  numberOfAccommodationUnits: project.homes,
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-IN" className={archivo.variable}>
      <body>
        <a className="skip" href="#main">
          Skip to content
        </a>
        <Header />
        {children}
        <Footer />
        <AssistantLauncher />
        <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(structured)} />
      </body>
    </html>
  )
}
