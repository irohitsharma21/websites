import type { ReactNode } from 'react'
import { Footer } from '@/components/Chrome'
import { Header } from '@/components/Header'

export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <a className="skip" href="#main">Skip to the menu</a>
      <Header />
      <main id="main">{children}</main>
      <Footer />
    </>
  )
}
