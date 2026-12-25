import type { ReactNode } from 'react'
import Header from './Header'
import Footer from './Footer'

/** The website's own header and footer. The members' app at /app/ has neither. */
export default function SiteFrame({ children }: { children: ReactNode }) {
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <Header />
      <main id="main">{children}</main>
      <Footer />
    </>
  )
}
