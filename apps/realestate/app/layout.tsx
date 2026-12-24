import type { ReactNode } from 'react'
import { Archivo } from 'next/font/google'
import { buildMetadata, buildViewport } from '@rohit/kit/seo'
import { SITE_URL } from '@/site'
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

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-IN" className={archivo.variable}>
      <body>
        <a className="skip" href="#main">
          Skip to content
        </a>
        {children}
      </body>
    </html>
  )
}
