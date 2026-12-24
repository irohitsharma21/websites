import type { ReactNode } from 'react'
import { Outfit } from 'next/font/google'
import { buildMetadata, buildViewport, jsonLd } from '@rohit/kit/seo'
import { ShopProvider } from '@/lib/shop'
import { Header, Footer } from '@/components/Chrome'
import { AssistantDock } from '@/components/AssistantDock'
import { SITE_URL } from '@/site'
import { shop } from '@/content/info'
import './globals.css'

const outfit = Outfit({ subsets: ['latin'], display: 'swap', variable: '--font', weight: ['300', '400', '500', '600'] })

export const metadata = buildMetadata({
  siteName: 'Peeli Batti',
  title: 'Peeli Batti · Brass, cane and glass lamps from Moradabad',
  description: 'Table, floor, wall and pendant lamps made in a Moradabad workshop and sent across India. Every lamp on the site has a switch: turn them on and the page lights up.',
  url: SITE_URL,
  ogImageAlt: 'A cane pendant lamp, switched on, throwing a lattice of light on a plum wall',
})
export const viewport = buildViewport('#3B2F4A')

// Before first paint: restore the page light level from the lamps left on last time.
const restore = `try{var n=JSON.parse(localStorage.getItem('pb-lit')||'[]').length;document.documentElement.dataset.lit=n>=5?4:n>=3?3:n}catch(e){}`

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-IN" className={outfit.variable} data-lit="0" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: restore }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={jsonLd({ '@context': 'https://schema.org', '@type': 'WebSite', name: shop.name, url: SITE_URL, description: 'Concept website for a fictional online lamp shop.' })}
        />
      </head>
      <body>
        <a href="#main" className="skip">Skip to content</a>
        <ShopProvider>
          <Header />
          <main id="main">{children}</main>
          <Footer />
          <AssistantDock />
        </ShopProvider>
      </body>
    </html>
  )
}
