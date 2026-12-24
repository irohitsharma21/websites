import type { ReactNode } from 'react'
import { Footer, Header } from '@/components/Chrome'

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
