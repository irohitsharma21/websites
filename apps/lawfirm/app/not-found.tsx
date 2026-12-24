import type { Metadata } from 'next'
import Link from 'next/link'
import { Page } from '@/components/Page'
import { Still } from '@/components/Still'
import { practices } from '@/content/practices'
import c from '@/components/consult.module.css'

export const metadata: Metadata = { title: 'Page not found' }

export default function NotFound() {
  return (
    <Page flush>
      <section className="spread dark masthead">
        <p className={`side ${c.crumb}`}>Error 404</p>
        <div className="body">
          <h1 className="title wide">This page is not in the book.</h1>
          <p className={`lead ${c.lead}`}>
            The address may have been mistyped, or the page withdrawn. Everything the firm has published is listed
            here.
          </p>
          <ul className="dash gap1">
            <li>
              <Link href="/">Title page</Link>
            </li>
            <li>
              <Link href="/practice/">Practice areas</Link>:{' '}
              {practices.map((p, i) => (
                <span key={p.slug}>
                  <Link prefetch={false} href={`/practice/${p.slug}/`}>{p.name.toLowerCase()}</Link>
                  {i < practices.length - 1 ? ', ' : ''}
                </span>
              ))}
            </li>
            <li>
              <Link href="/find/">Find where your matter belongs</Link>
            </li>
            <li>
              <Link href="/consult/">Request a consultation</Link>
            </li>
            <li>
              <Link href="/firm/">The firm, fees and chambers</Link>
            </li>
            <li>
              <Link href="/notice/">Notice to the reader</Link>
            </li>
          </ul>
        </div>
        <Still id="shelf" sizes="100vw" className="mastShelf" />
      </section>
    </Page>
  )
}
