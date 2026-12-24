import type { ReactNode } from 'react'
import type { Viewport } from 'next'
import { Figtree, Noto_Sans_Devanagari } from 'next/font/google'
import { buildMetadata, buildViewport } from '@rohit/kit/seo'
import { SITE_URL } from '@/site'
import { PREFS_SCRIPT } from '@/lib/prefs-script'
import './globals.css'

const latin = Figtree({ subsets: ['latin'], display: 'swap', variable: '--font-latin' })
// Hindi face: fetched only when Devanagari text is on screen, never preloaded.
const deva = Noto_Sans_Devanagari({ subsets: ['devanagari'], display: 'swap', preload: false, variable: '--font-deva' })

export const metadata = buildMetadata({
  siteName: 'Tasalli Clinic',
  title: 'Tasalli Clinic · Multi-speciality clinic in Indirapuram, Ghaziabad',
  description:
    'Find the right doctor by your problem, see the fee and book a time. General medicine, child care, women’s health, bones and joints, skin, dental and physiotherapy. In English and Hindi.',
  url: SITE_URL,
  ogImageAlt: 'Tasalli Clinic, Indirapuram: find a doctor by your problem and book a time',
})
export const viewport: Viewport = { ...buildViewport('#0B2440'), colorScheme: 'light' }

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-IN" data-lang="en" className={`${latin.variable} ${deva.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: PREFS_SCRIPT }} />
      </head>
      <body>{children}</body>
    </html>
  )
}
