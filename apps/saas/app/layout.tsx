import type { ReactNode } from 'react'
import './globals.css'
import { Onest } from 'next/font/google'
import { buildMetadata, buildViewport } from '@rohit/kit/seo'
import { SITE_URL } from '@/site'
import Header from '@/components/Header'
import Footer from '@/components/Footer'

const onest = Onest({ subsets: ['latin'], display: 'swap', variable: '--font', adjustFontFallback: true })

export const metadata = buildMetadata({
  siteName: 'Pheri',
  title: 'Pheri — today’s delivery round, in the shortest order',
  description:
    'Pheri plans the daily delivery round for shops that deliver in their own town: it orders the stops, splits them between riders and gives each rider a list on WhatsApp. Try the planner on the first screen.',
  url: SITE_URL,
  ogImageAlt: 'Pheri: a delivery round drawn on a street map',
})
export const viewport = buildViewport('#f3f5f8')

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-IN" className={onest.variable}>
      <body>
        <a className="skip" href="#main">
          Skip to the content
        </a>
        <Header />
        <main id="main">{children}</main>
        <Footer />
      </body>
    </html>
  )
}
