import type { Metadata } from 'next'
import Link from 'next/link'
import { Picture } from '@rohit/kit/picture'
import { VisitForm } from '@/components/visit/VisitForm'
import { project } from '@/content/project'
import { pictures } from '@/lib/pictures'
import s from './page.module.css'

export const metadata: Metadata = {
  title: 'Book a visit to the sales gallery',
  description:
    'See the scale model, walk through a full-size 4 BHK show home and stand where your floor will be. The Surmai sales gallery in Sector 65, Gurugram is open all days, 10 am to 7 pm. This form is a demo and sends nothing.',
  alternates: { canonical: '/visit/' },
}

const INCLUDES = [
  { title: 'The scale model', text: 'The tower and its grounds at 1:100, with every floor you can ask about.' },
  { title: 'A full-size 4 BHK show home', text: 'Built to the drawings on this site, so you can check a room size with your own feet.' },
  { title: 'The site edge', text: 'A short walk to see the direction, and the view, your floor will have.' },
]

export default function VisitPage() {
  return (
    <main id="main" data-ground="paper" className={s.page}>
      <div className={`wrap ${s.grid}`}>
        <div className={s.intro}>
          <h1 className={s.h1}>Come and see it for yourself</h1>
          <p className={s.lede}>A visit takes about 45 minutes. Choose a day and a time, and tell us which home you have in mind if you already know.</p>
        </div>

        <section className={s.formCol} aria-labelledby="visit-form-title">
          <h2 id="visit-form-title" className={s.h2}>
            Request a visit
          </h2>
          <VisitForm />
          <figure className={s.model}>
            <Picture img={pictures.model} alt="The whole tower on its square of ground, seen from above like a scale model, with the homes on sale lit." sizes="(min-width: 1000px) 54vw, 100vw" imgClassName={s.photo} />
            <figcaption>The tower and its ground, rendered by computer. Lit homes are on sale.</figcaption>
          </figure>
        </section>

        <aside className={s.side} aria-label="About the visit">
          <div className={s.block}>
            <h2 className={s.h3}>What you will see</h2>
            <ol className={s.includes}>
              {INCLUDES.map((x) => (
                <li key={x.title}>
                  <h3>{x.title}</h3>
                  <p>{x.text}</p>
                </li>
              ))}
            </ol>
          </div>
          <div className={s.block}>
            <h2 className={s.h3}>Where and when</h2>
            <dl className={s.where}>
              <div>
                <dt>Address</dt>
                <dd>
                  <address>
                    {project.addressLines.map((l) => (
                      <span key={l}>{l}</span>
                    ))}
                  </address>
                </dd>
              </div>
              <div>
                <dt>Open</dt>
                <dd>
                  {project.gallery.days}, {project.gallery.hours}
                </dd>
              </div>
              <div>
                <dt>Phone</dt>
                <dd className="fig">{project.phone}</dd>
              </div>
              <div>
                <dt>Parking</dt>
                <dd>Visitor parking at the gallery gate</dd>
              </div>
            </dl>
          </div>
          <p className={s.concept}>
            {project.conceptNote} The phone number is made up as well. <Link href="/residences/">See the homes and prices</Link>
          </p>
        </aside>
      </div>
    </main>
  )
}
