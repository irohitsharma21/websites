import type { ReactNode } from 'react'
import Link from 'next/link'
import { Familjen_Grotesk } from 'next/font/google'
import { buildMetadata, buildViewport, jsonLd } from '@rohit/kit/seo'
import { conceptLink } from '@rohit/kit/concept'
import { SITE_URL, SLUG } from '@/site'
import { Mark } from '@/components/Mark'
import './globals.css'

const font = Familjen_Grotesk({ subsets: ['latin'], weight: ['400', '500', '600', '700'], display: 'swap', variable: '--font', adjustFontFallback: true, fallback: ['Helvetica Neue', 'Arial', 'sans-serif'] })

export const metadata = buildMetadata({
  siteName: 'Studio Kamra',
  title: 'Studio Kamra · Interior design in Gomti Nagar, Lucknow',
  description: 'One room, one fixed camera. Change the wall finish, the floor, the sofa fabric and the hour, save the look you like and send it to the studio. Interior design for homes in Lucknow, one room at a time or the whole house.',
  url: SITE_URL,
  ogImageAlt: 'A drawing room by Studio Kamra, Lucknow',
})
export const viewport = buildViewport('#d5d8cf')

const structured = {
  '@context': 'https://schema.org',
  '@type': 'ProfessionalService',
  name: 'Studio Kamra',
  description: 'A concept website for a fictional interior design studio. Not a real business.',
  url: SITE_URL,
  address: { '@type': 'PostalAddress', addressLocality: 'Lucknow', addressRegion: 'Uttar Pradesh', postalCode: '226010', addressCountry: 'IN' },
}

export default function RootLayout({ children }: { children: ReactNode }) {
  const concept = conceptLink(SLUG)
  return (
    <html lang="en-IN" className={font.variable}>
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <header className="head">
          <Link href="/" className="mark" aria-label="Studio Kamra, home"><Mark />Studio Kamra</Link>
          <nav className="nav" aria-label="Main">
            <Link href="/#studio" className="wide">Studio and fees</Link>
            <Link href="/#process" className="wide">Process</Link>
            <Link href="/enquiry/" className="cta">Enquire</Link>
          </nav>
        </header>
        {children}
        <footer className="foot">
          <div className="footGrid">
            <p className="footName">Studio Kamra</p>
            <p className="footCol"><b>Studio</b>Gomti Nagar, Lucknow,<br />Uttar Pradesh 226010</p>
            <p className="footCol"><b>Call</b>+91 522 555 0108<br />Monday to Saturday, 10:30 am to 7 pm</p>
            <p className="footCol"><b>Start</b><Link href="/#room">The room</Link><br /><Link href="/enquiry/">Send an enquiry</Link></p>
          </div>
          <div className="footBase">
            <span>{concept.disclosure} The phone number is not real.</span>
            <a href={concept.href} title={concept.title} target="_blank" rel="noopener">{concept.label} ↗</a>
          </div>
        </footer>
        <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(structured)} />
      </body>
    </html>
  )
}
