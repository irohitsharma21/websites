import type { ReactNode } from 'react'
import { IBM_Plex_Sans } from 'next/font/google'
import { buildMetadata, buildViewport } from '@rohit/kit/seo'
import { SITE_URL } from '@/site'
import { firm } from '@/content/firm'
import './globals.css'

const plex = IBM_Plex_Sans({ subsets: ['latin', 'latin-ext'], axes: ['wdth'], display: 'swap', variable: '--font-plex', adjustFontFallback: true })

export const metadata = buildMetadata({
  siteName: firm.name,
  title: `${firm.name}, Chartered Accountants · ${firm.locality}`,
  description:
    'Chartered accountants in Sector 34, Chandigarh: GST, income tax, audit, bookkeeping and company filings. With GST, EMI and SIP calculators and a compliance calendar that counts from today.',
  url: SITE_URL,
  ogImageAlt: `${firm.name}, Chartered Accountants, Chandigarh`,
})
export const viewport = buildViewport('#0D3B2E')

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-IN" className={plex.variable}>
      <body>{children}</body>
    </html>
  )
}
