import Link from 'next/link'
import { Picture, type ImgEntry } from '@rohit/kit/picture'
import { conceptLink } from '@rohit/kit/concept'
import imagesJson from '@/content/images.json'
import { Wordmark } from '@/components/Chrome'
import { SLUG } from '@/site'
import s from './not-found.module.css'

export const metadata = { title: 'Nothing under this cover' }

export default function NotFound() {
  const img = (imagesJson as unknown as Record<string, ImgEntry>)['table/empty']
  const c = conceptLink(SLUG)
  return (
    <main className={s.page}>
      <Link href="/" className={s.home} aria-label="Saleeqa, home"><Wordmark /></Link>
      <div className={s.body}>
        <div className={s.text}>
          <h1>Nothing under this cover.</h1>
          <p>We lifted it and the plate was empty. The page you asked for has moved or was never on the menu.</p>
          <div className={s.acts}>
            <Link href="/" className="btn">Back to the menu</Link>
            <Link href="/book/" className="btn btn-line">Book a table</Link>
          </div>
        </div>
        {img && <Picture img={img} alt="An empty brass thali on the tablecloth, the cover taken away" sizes="(min-width: 900px) 55vw, 100vw" priority className={s.pic} placeholder="none" />}
      </div>
      <p className={s.concept}><a href={c.href} title={c.title}>{c.label}</a> <span>{c.disclosure}</span></p>
    </main>
  )
}
