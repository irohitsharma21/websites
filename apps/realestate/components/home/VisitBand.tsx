import Link from 'next/link'
import { Picture } from '@rohit/kit/picture'
import { project } from '@/content/project'
import { pictures } from '@/lib/pictures'
import s from './visit-band.module.css'

export default function VisitBand() {
  return (
    <section className={s.band} data-ground="photo" aria-labelledby="visit-title">
      <Picture img={pictures['tower-below']} alt="" sizes="100vw" className={s.picture} imgClassName={s.photo} />
      <div className={`wrap ${s.body}`}>
        <h2 id="visit-title" className={s.title}>
          Come and see it at dusk.
        </h2>
        <div>
          <p className={s.hours}>
            Open {project.gallery.days.toLowerCase()}, {project.gallery.hours}
            <span>{project.locality}</span>
          </p>
          <div className={s.act}>
            <Link href="/visit/" className="btn btn--lamp">
              Book a visit
            </Link>
            <p>The visit form is a demo. Nothing is sent.</p>
          </div>
        </div>
      </div>
    </section>
  )
}
