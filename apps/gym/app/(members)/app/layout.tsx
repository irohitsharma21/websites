import type { ReactNode } from 'react'
import type { Metadata, Viewport } from 'next'
import { Mona_Sans } from 'next/font/google'
import Offline from '@/components/heat/Offline'
import './heat.css'

const mona = Mona_Sans({ subsets: ['latin'], axes: ['wdth'], display: 'swap', variable: '--font-mona' })

export const metadata: Metadata = {
  title: 'Members’ app',
  description: 'The members’ app of Bhaar, a fictional strength gym: book a class, join the waiting list, load the bar, and see it land at the front desk. A concept by Rohit Sharma.',
  manifest: '/app/manifest.webmanifest',
  appleWebApp: { capable: true, title: 'Bhaar', statusBarStyle: 'black-translucent' },
  icons: { icon: '/app/icon-192.png', apple: '/app/apple-touch-icon.png' },
}
export const viewport: Viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#0A0320', colorScheme: 'dark' }

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <div className={`${mona.variable} heat`}>
      {children}
      <noscript>
        <p className="heat-noscript">This app needs JavaScript. The class timetable is also on the gym’s website, at /timetable/.</p>
      </noscript>
      <Offline />
    </div>
  )
}
