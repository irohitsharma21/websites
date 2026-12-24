import type { ReactNode } from 'react'
import { Gloock, Instrument_Sans } from 'next/font/google'
import { buildMetadata, buildViewport, jsonLd } from '@rohit/kit/seo'
import { SITE_URL } from '@/site'
import { STUDIO } from '@/content/functions'
import { TILE_CSS } from '@/lib/tiles'
import './globals.css'

const display = Gloock({ subsets: ['latin'], weight: '400', display: 'swap', variable: '--font-display', adjustFontFallback: true })
const text = Instrument_Sans({ subsets: ['latin'], weight: ['400', '500', '600'], display: 'swap', variable: '--font-text', adjustFontFallback: true })

export const metadata = buildMetadata({
  siteName: STUDIO.name,
  title: 'Chaar Rasmein · Wedding and event planner, Jaipur',
  description:
    'Design, decor and coordination for every function. Choose haldi, mehndi, sangeet or reception and the page is dressed for it. Budget planner with a plan you can share.',
  url: SITE_URL,
  ogImageAlt: 'Chaar Rasmein, weddings and events in Jaipur: marigold strings on turmeric yellow',
})
export const viewport = buildViewport('#FFC72C')

// Before first paint: mark that scripts run, and carry the chosen function's dress over to the planner.
const BOOT = `(function(){var d=document.documentElement;d.classList.add('js');try{if(location.pathname.indexOf('/plan')===0){var f=sessionStorage.getItem('cr-fn');if(f==='mehndi'||f==='sangeet'||f==='reception')d.setAttribute('data-fn',f)}}catch(e){}})()`

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-IN" className={`${display.variable} ${text.variable}`} suppressHydrationWarning>
      <head>
        <style dangerouslySetInnerHTML={{ __html: TILE_CSS }} />
        <script dangerouslySetInnerHTML={{ __html: BOOT }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={jsonLd({
            '@context': 'https://schema.org',
            '@type': 'WebSite',
            name: STUDIO.name,
            url: SITE_URL,
            description: 'Concept website for a fictional wedding and event planner in Jaipur.',
          })}
        />
      </head>
      <body>
        <a className="skip" href="#main">
          Skip to content
        </a>
        {children}
      </body>
    </html>
  )
}
