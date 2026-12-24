import type { ReactNode } from 'react'
import localFont from 'next/font/local'
import { buildMetadata, buildViewport } from '@rohit/kit/seo'
import { NoticeSlip } from '@/components/NoticeSlip'
import { SITE_NAME, SITE_URL } from '@/site'
import './globals.css'

// Newsreader (Production Type, SIL OFL), subset by tools/subset-fonts.sh: one weight, the whole
// optical-size axis, and the rupee sign in the same file. See ASSETS.md.
const news = localFont({
  src: [
    { path: './fonts/Newsreader-Roman-opsz.woff2', weight: '400', style: 'normal' },
    { path: './fonts/Newsreader-Italic-opsz.woff2', weight: '400', style: 'italic' },
  ],
  display: 'swap',
  variable: '--font-news',
  adjustFontFallback: 'Times New Roman',
  fallback: ['Georgia', 'Times New Roman', 'serif'],
})

export const metadata = buildMetadata({
  siteName: SITE_NAME,
  title: 'Raizada Kidwai & Bhalla, Advocates & Solicitors, New Delhi',
  description:
    'A firm of advocates in Nizamuddin East, New Delhi: civil and commercial disputes, property and tenancy, family and succession, cheque bounce and recovery, consumer, company and employment matters. Find where your matter belongs, or request a consultation.',
  url: SITE_URL,
  ogImageAlt: 'Raizada Kidwai & Bhalla, Advocates & Solicitors, Nizamuddin East, New Delhi',
})
export const viewport = { ...buildViewport('#ffffff'), colorScheme: 'light' as const }

// Returning readers who have acknowledged the Bar Council notice never see the slip flash.
const noticeScript = `try{if(localStorage.getItem('rkb.notice')==='1')document.documentElement.dataset.notice='read'}catch(e){}`

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-IN" className={news.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: noticeScript }} />
      </head>
      <body>
        {children}
        <NoticeSlip />
      </body>
    </html>
  )
}
