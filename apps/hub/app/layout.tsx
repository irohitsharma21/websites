import type { ReactNode } from 'react'
// The base rules come first, so a component's own class can override a shared one such as .btn.
import './globals.css'
import { buildMetadata, buildViewport, jsonLd } from '@rohit/kit/seo'
import { owner } from '@rohit/kit/owner'
import { display, textFont } from '@/lib/fonts'
import { SiteFooter } from '@/components/SiteFooter'
import { ReturnPlace } from '@/components/view/ReturnPlace'
import { SITE_URL } from '../site'

export const metadata = buildMetadata({
  siteName: owner.brand,
  title: `${owner.brand} — websites, chatbots and voice agents for your business`,
  description: `${owner.brand} is a studio in ${owner.city}, led by AI engineer ${owner.name}. We build websites, online stores, apps, chatbots, voice agents and business automation. Open a finished sample for your kind of business.`,
  url: SITE_URL,
  ogImageAlt: `A market street at dusk where every shop is a sample website by ${owner.brand}`,
  index: true,
})
export const viewport = buildViewport('#0E1A2F')

// The studio is the organisation; the person who leads it is its founder, and his profiles belong to him.
const ld = {
  '@context': 'https://schema.org',
  '@type': 'ProfessionalService',
  name: owner.brand,
  description: 'A studio that builds websites, online stores, apps, chatbots, voice agents and business automation.',
  url: SITE_URL,
  telephone: owner.phone,
  email: owner.email,
  areaServed: 'IN',
  address: { '@type': 'PostalAddress', addressLocality: owner.city, addressRegion: owner.region, addressCountry: 'IN' },
  founder: {
    '@type': 'Person',
    name: owner.name,
    jobTitle: owner.role,
    email: owner.email,
    telephone: owner.phone,
    address: { '@type': 'PostalAddress', addressLocality: owner.city, addressRegion: owner.region, addressCountry: 'IN' },
    sameAs: [owner.linkedin, owner.github],
  },
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-IN" className={`${display.variable} ${textFont.variable}`}>
      <body>
        {/* A sample's footer links back here. If that happens inside the viewer's frame, take over the whole tab. */}
        <script dangerouslySetInnerHTML={{ __html: 'if(window.top!==window.self){try{window.top.location.replace(window.location.href)}catch(e){}}' }} />
        <ReturnPlace />
        <a className="skip" href="#main">
          Skip to the content
        </a>
        {children}
        <SiteFooter />
        <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(ld)} />
      </body>
    </html>
  )
}
