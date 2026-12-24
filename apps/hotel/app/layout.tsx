import type { ReactNode } from 'react'
import { Marcellus, Figtree } from 'next/font/google'
import { buildMetadata, buildViewport, jsonLd } from '@rohit/kit/seo'
import { SmoothScroll } from '@rohit/kit/smooth-scroll'
import 'lenis/dist/lenis.css'
import './globals.css'
import { SITE_URL } from '../site'
import { resort } from '../content/stay'
import AssistantMount from '../components/assistant/AssistantMount'

const display = Marcellus({ subsets: ['latin'], weight: '400', display: 'swap', variable: '--font-display', adjustFontFallback: true, fallback: ['Georgia', 'serif'] })
const text = Figtree({ subsets: ['latin'], weight: ['400', '500', '600'], display: 'swap', variable: '--font-text', adjustFontFallback: true, fallback: ['system-ui', 'sans-serif'] })

export const metadata = buildMetadata({
  siteName: resort.name,
  title: 'Aath Pehar — a hill resort near Mukteshwar, Kumaon',
  description: 'One valley, eight watches of the day. Fifteen rooms at about 2,100 m in Sitla, facing the snow line from Trishul to Panchachuli. A concept website.',
  url: SITE_URL,
  ogImageAlt: 'The valley below Aath Pehar at dawn, with the snow line turning pink',
})
export const viewport = buildViewport('#c9b7ce')

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-IN" className={`${display.variable} ${text.variable}`}>
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <SmoothScroll lerp={0.1}>{children}</SmoothScroll>
        <AssistantMount />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={jsonLd({ '@context': 'https://schema.org', '@type': 'WebSite', name: resort.name, url: SITE_URL, description: 'Concept website for a fictional hill resort near Mukteshwar.' })}
        />
      </body>
    </html>
  )
}
