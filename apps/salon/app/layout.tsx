import type { ReactNode } from 'react'
import { Manrope, Syne } from 'next/font/google'
import { buildMetadata, buildViewport } from '@rohit/kit/seo'
import { SITE_URL } from '@/site'
import './globals.css'

const display = Syne({ subsets: ['latin'], display: 'swap', variable: '--font-display', adjustFontFallback: true })
const body = Manrope({ subsets: ['latin', 'latin-ext'], display: 'swap', variable: '--font-body', adjustFontFallback: true })

export const metadata = buildMetadata({
  siteName: 'Gesu Salon & Spa',
  title: 'Gesu Salon & Spa, Ludhiana — everything done in one sitting',
  description:
    'Hair, skin, nails and spa in Sarabha Nagar, Ludhiana. Add your services, see who does them all and when they are free, with the time and the bill worked out as you go.',
  url: SITE_URL,
  ogImageAlt: 'Gesu Salon & Spa, Ludhiana: a ribbon of fine tomato-red strands on lilac grey',
})
export const viewport = buildViewport('#CFC7D9')

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-IN" className={`${display.variable} ${body.variable}`}>
      <body>{children}</body>
    </html>
  )
}
