import Link from 'next/link'
import { Shell } from '@/components/Chrome'
import { Obj } from '@/components/Obj'
import { T } from '@/components/T'
import p from './(site)/inner.module.css'

export const metadata = { title: 'Page not found' }

export default function NotFound() {
  return (
    <Shell>
      <div className="wrap">
        <header className={`${p.pageHead} ${p.headSide}`}>
          <h1>
          <T en="This page is not here" hi="यह पेज यहाँ नहीं है" />
          </h1>
          <p>
          <T
            en="The link may be old or typed wrongly. Nothing is wrong with your phone. You can go to the first page, or straight to booking."
            hi="हो सकता है लिंक पुराना हो या ग़लत लिखा गया हो। आपके फ़ोन में कोई ख़राबी नहीं है। आप पहले पेज पर जा सकते हैं या सीधे बुकिंग पर।"
          />
          </p>
          <Obj id="street" sizes="(min-width: 900px) 42rem, 100vw" className={p.headArt} />
        </header>
        <div className={p.lostLinks}>
          <Link href="/" className="btn btnPrimary">
            <T en="Go to the first page" hi="पहले पेज पर जाएँ" />
          </Link>
          <Link href="/book/" className="btn btnPlain">
            <T en="Find a doctor" hi="डॉक्टर खोजें" />
          </Link>
        </div>
      </div>
    </Shell>
  )
}
