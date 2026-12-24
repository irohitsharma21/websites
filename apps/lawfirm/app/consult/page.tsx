import type { Metadata } from 'next'
import { ConsultForm } from '@/components/ConsultForm'
import { Note } from '@/components/Note'
import { Page } from '@/components/Page'
import { Still } from '@/components/Still'
import { firm } from '@/content/firm'
import { practices } from '@/content/practices'
import { situations } from '@/content/situations'
import { rupees, typeset } from '@/lib/typeset'
import c from '@/components/consult.module.css'

export const metadata: Metadata = {
  title: 'Request a consultation',
  description:
    'Ask for a first consultation in chambers, by phone or by video. A demonstration form: it checks what you enter and sends nothing.',
  alternates: { canonical: '/consult/' },
}

export default function ConsultPage() {
  const matters = practices.map((p) => ({ slug: p.slug, name: p.short }))
  const about = Object.fromEntries(situations.map((s) => [s.id, [s.practice, s.said] as [string, string]]))
  return (
    <Page current="consult">
      <header className="spread dark masthead withPic">
        <p className={`side ${c.crumb}`}>First consultation</p>
        <div className="body">
          <h1 className="title wide">Request a consultation</h1>
          <p className={`lead ${c.lead}`}>
            {typeset(
              `Tell us a little about the matter and when you are free. The first consultation is ${rupees(firm.consultFee)} for up to ${firm.consultMinutes} minutes, in chambers, by phone or by video.`,
            )}
          </p>
          <Note label="A demonstration" className={c.leadNote}>
            This form checks what you enter and shows what a real request would look like. It sends nothing and books
            nothing.
          </Note>
        </div>
        <Still id="diary" sizes="(min-width: 62rem) 46rem, 100vw" className="mastPic" priority />
      </header>
      <ConsultForm matters={matters} about={about} />
    </Page>
  )
}
