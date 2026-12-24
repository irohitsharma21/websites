import Link from 'next/link'
import { notFound } from 'next/navigation'
import Arrow from '@/components/Arrow'
import { ApplyForm } from '@/components/DemoForms'
import ui from '@/components/ui.module.css'
import { jobs } from '@/content/jobs'
import s from '../careers.module.css'

export function generateStaticParams() {
  return jobs.map((j) => ({ slug: j.slug }))
}
export const dynamicParams = false

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const j = jobs.find((x) => x.slug === slug)
  if (!j) return {}
  return { title: `${j.title}, ${j.city}`, description: `${j.summary} ${j.band} of experience. ${j.shift}.` }
}

export default async function Role({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const j = jobs.find((x) => x.slug === slug)
  if (!j) notFound()
  return (
    <article className={`${ui.frame} ${s.role}`}>
      <div className={ui.pageTop} style={{ paddingBottom: 0 }}>
        <Link href="/careers/" className={ui.crumb}>
          <Arrow size={14} /> All openings
        </Link>
        <h1 className={ui.h1}>{j.title}</h1>
        <p className={ui.lede}>{j.summary}</p>
        <dl className={s.meta}>
          <div>
            <dt>City</dt>
            <dd>{j.city}</dd>
          </div>
          <div>
            <dt>Function</dt>
            <dd>{j.fn}</dd>
          </div>
          <div>
            <dt>Experience</dt>
            <dd>{j.band}</dd>
          </div>
          <div>
            <dt>Hours</dt>
            <dd>{j.shift}</dd>
          </div>
          <div>
            <dt>Pay</dt>
            <dd>{j.ctc}</dd>
          </div>
        </dl>
      </div>
      <div className={ui.grid}>
        <div className={s.main}>
          <div className={s.lists}>
            <section aria-labelledby="h-does">
              <h2 className={ui.h3} id="h-does">
                What you will do
              </h2>
              <ul>
                {j.does.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </section>
            <section aria-labelledby="h-needs">
              <h2 className={ui.h3} id="h-needs">
                What you need
              </h2>
              <ul>
                {j.needs.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </section>
          </div>
          <section className={s.apply} aria-labelledby="h-apply">
            <h2 className={ui.h2} id="h-apply">
              Apply for this role
            </h2>
            <p className={s.intro}>Posted {j.posted}. It takes about two minutes. We never ask applicants for money at any stage.</p>
            <ApplyForm role={j.title} city={j.city} />
          </section>
        </div>
      </div>
    </article>
  )
}
