import type { Metadata } from 'next'
import { frames, series } from '../../content/frames'
import Banner from '../../components/Banner'
import p from '../page.module.css'

export const metadata: Metadata = {
  title: 'Picture credits',
  description: 'Every photograph on this concept site, with its real photographer and a link to the original on Unsplash.',
}

export default function Credits() {
  return (
    <>
    <Banner id="table-05" word="Credits" size={21.6} pos="50% 62%" />
    <div className={p.page}>
      <p className={p.title}>Who really took these pictures.</p>
      <div className={p.prose} style={{ marginTop: 'clamp(20px, 3vw, 40px)' }}>
        <p className={p.lead}>Ira Dhanoa is a concept. The 32 photographs are the work of the 26 photographers below.</p>
        <p>
          Each picture was published by its photographer on Unsplash and is used here under the Unsplash Licence. They were chosen to read as four series
          and colour-graded as sets for this concept; titles and frame numbers are ours, not the photographers’. If one of these is yours and you would
          like it removed, the concept link in the footer reaches the person who built this site.
        </p>
      </div>
      <div className={p.credits}>
        {series.map((sr) => (
          <section key={sr.id} aria-labelledby={`c-${sr.id}`}>
            <h2 id={`c-${sr.id}`}>{sr.name}</h2>
            <ul className={p.clist}>
              {frames
                .filter((f) => f.series === sr.id)
                .map((f) => (
                  <li key={f.id}>
                    <a className={p.cthumb} href={`/?f=${f.id}`} aria-label={`Open frame ${f.n}, ${f.title}, on the sheet`}>
                      <img src={`${f.src}-360.webp`} alt="" width={f.w} height={f.h} loading="lazy" decoding="async" />
                    </a>
                    <div className={p.cmeta}>
                      <span>
                        <span className={p.cno}>Frame {f.n}.</span> <strong>{f.title}</strong>
                      </span>
                      <span>
                        Photograph by{' '}
                        <span style={{ whiteSpace: 'nowrap' }}>
                          <a href={`https://unsplash.com/@${f.user}`} target="_blank" rel="noopener noreferrer">
                            {f.author}
                          </a>
                          .
                        </span>{' '}
                        <a href={`https://unsplash.com/photos/${f.page}`} target="_blank" rel="noopener noreferrer" aria-label={`Original on Unsplash, frame ${f.n} (opens in a new tab)`}>
                          Original on Unsplash
                        </a>
                      </span>
                    </div>
                  </li>
                ))}
            </ul>
          </section>
        ))}
        <section aria-labelledby="c-type">
          <h2 id="c-type">Typeface</h2>
          <p style={{ marginTop: 12, maxWidth: '40rem' }}>
            Schibsted Grotesk, designed by Bakken &amp; Bæck for Schibsted, under the SIL Open Font Licence. Self-hosted. Nothing on this site is loaded
            from another server.
          </p>
        </section>
      </div>
    </div>
    </>
  )
}
