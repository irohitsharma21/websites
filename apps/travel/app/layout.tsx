import type { ReactNode } from 'react'
import { Bricolage_Grotesque } from 'next/font/google'
import { buildMetadata, buildViewport, jsonLd } from '@rohit/kit/seo'
import 'lenis/dist/lenis.css'
import './globals.css'
import { SITE_URL } from '../site'
import { Bar } from '../components/Bar'
import { Foot } from '../components/Foot'
import { Smooth } from '../components/Smooth'

const font = Bricolage_Grotesque({ subsets: ['latin'], display: 'swap', axes: ['opsz', 'wdth'], variable: '--font-b', adjustFontFallback: true })

export const metadata = buildMetadata({
  siteName: 'Us Paar',
  title: 'Us Paar — small-group Himalayan treks from Manali',
  description:
    'Fly the Hampta Pass route over real terrain, camp by camp, then build your own trek: days, group size, month and cost per person. Small groups from Vashisht, Manali.',
  url: SITE_URL,
  ogImageAlt: 'Us Paar: the Hampta Pass route drawn in orange over the mountains between Kullu and Lahaul',
})
export const viewport = buildViewport('#f3f6f7')

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-IN" className={font.variable}>
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <Smooth>
          <Bar />
          {children}
          <Foot />
        </Smooth>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={jsonLd({
            '@context': 'https://schema.org',
            '@type': 'WebSite',
            name: 'Us Paar',
            url: SITE_URL,
            description: 'Concept website for a fictional trekking company in Manali.',
          })}
        />
      </body>
    </html>
  )
}
