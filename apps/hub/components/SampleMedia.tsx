// What a sample looks like: its recording (or a screenshot), and the phone view beside it.
// Until captures exist it shows the sample's lit shopfront from the street.
import { Picture, type ImgEntry } from '@rohit/kit/picture'
import { img, mediaFor, type Sample } from '@/content/catalog'
import { ClipPlayer } from './ClipPlayer'
import s from './SampleMedia.module.css'

function fileAt(entry: ImgEntry, target: number): string {
  const w = entry.widths.find((x) => x >= target) ?? entry.widths[entry.widths.length - 1]
  return `${entry.src}-${w}.webp`
}

export function SampleMedia({ sample }: { sample: Sample }) {
  const m = mediaFor(sample)
  const posterEntry = m.clip ? (img(m.clip.poster) ?? m.desktop) : undefined
  const poster = posterEntry ? fileAt(posterEntry, 1080) : undefined
  const ratio = m.clip ? `${m.clip.w} / ${m.clip.h}` : m.desktop ? `${m.desktop.w} / ${m.desktop.h}` : '16 / 10'
  const hasCapture = Boolean(m.clip || m.desktop)
  if (!hasCapture && !m.shopOn && !m.phone) return null
  return (
    <div className={s.media} data-phone={m.phone ? '' : undefined}>
      <figure className={s.desk}>
        <div className={s.screen} style={{ aspectRatio: ratio }} data-fallback={hasCapture ? undefined : ''}>
          {m.clip ? (
            <>
              {poster && <link rel="preload" as="image" href={poster} fetchPriority="high" />}
              <ClipPlayer
                mp4={m.clip.mp4}
                webm={m.clip.webm}
                poster={poster}
                w={m.clip.w}
                h={m.clip.h}
                label={`A short silent recording of the ${sample.name} website`}
              />
            </>
          ) : m.desktop ? (
            <Picture
              img={m.desktop}
              alt={`The ${sample.name} website on a laptop screen`}
              sizes="(min-width: 1320px) 1000px, (min-width: 700px) 76vw, 92vw"
              priority
              imgClassName={s.fill}
            />
          ) : m.shopOn ? (
            <div className={s.shop}>
              <Picture
                img={m.shopOn}
                alt={`The ${sample.name} shopfront on the street, lit`}
                sizes="(min-width: 700px) 420px, 60vw"
                priority
                placeholder="none"
                imgClassName={s.shopImg}
              />
            </div>
          ) : null}
        </div>
        <figcaption className={s.cap}>
          {hasCapture ? 'On a laptop' : 'A recording of this sample is on its way. Open the site itself in the meantime.'}
        </figcaption>
      </figure>
      {m.phone && (
        <figure className={s.hand}>
          <div className={s.phone}>
            <Picture
              img={m.phone}
              alt={`The ${sample.name} website on a phone`}
              sizes="(min-width: 700px) 230px, 56vw"
              imgClassName={s.fill}
            />
          </div>
          <figcaption className={s.cap}>On a phone</figcaption>
        </figure>
      )}
    </div>
  )
}
