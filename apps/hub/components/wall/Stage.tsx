// A sample on show: its silent recording in a drawn browser window, with the phone view standing in front of it.
// Until a capture exists the window shows the sample's own shopfront from the street, lit at dusk.
import type { CSSProperties } from 'react'
import { Picture, type ImgEntry } from '@rohit/kit/picture'
import { img, mediaFor, type Sample } from '@/content/catalog'
import { Clip } from './Clip'
import s from './stage.module.css'

function fileAt(entry: ImgEntry, target: number): string {
  const w = entry.widths.find((x) => x >= target) ?? entry.widths[entry.widths.length - 1]
  return `${entry.src}-${w}.webp`
}
const host = (url: string) => url.replace(/^https?:\/\//, '').replace(/\/$/, '')

/** True when the sample has a recording or a screenshot. */
export function hasCapture(sample: Sample): boolean {
  const m = mediaFor(sample)
  return Boolean(m.clip || m.desktop)
}

export function Stage({ sample }: { sample: Sample }) {
  const m = mediaFor(sample)
  const shot = m.clip ? (img(m.clip.poster) ?? m.desktop) : m.desktop
  const poster = shot ? fileAt(shot, 1440) : undefined
  const ratio = m.clip ? `${m.clip.w} / ${m.clip.h}` : shot ? `${shot.w} / ${shot.h}` : '16 / 10'
  const screen = { viewTransitionName: `sample-${sample.slug}`, aspectRatio: ratio, '--tint': shot?.color ?? '#16263f' } as CSSProperties
  return (
    <div className={s.stage} data-phone={m.phone ? '' : undefined}>
      <figure className={s.browser}>
        <div className={s.chrome} aria-hidden="true">
          <span className={s.dots}>
            <i />
            <i />
            <i />
          </span>
          <span className={s.addr}>{host(sample.url)}</span>
        </div>
        <div className={s.screen} style={screen} data-kind={m.clip ? 'clip' : shot ? 'shot' : 'shop'}>
          {m.clip ? (
            <>
              {poster && <link rel="preload" as="image" href={poster} fetchPriority="high" />}
              <Clip mp4={m.clip.mp4} webm={m.clip.webm} poster={poster} w={m.clip.w} h={m.clip.h} label={`A short silent recording of the ${sample.name} website`} />
            </>
          ) : shot ? (
            <Picture img={shot} alt={`The first screen of the ${sample.name} website on a laptop`} sizes="(min-width: 1320px) 1130px, (min-width: 900px) 84vw, 94vw" priority imgClassName={s.fill} />
          ) : m.shopOn ? (
            <Picture img={m.shopOn} alt={`The ${sample.name} shopfront at dusk with its lights on`} sizes="(min-width: 900px) 520px, 80vw" priority placeholder="none" imgClassName={s.shop} />
          ) : (
            <span className={s.word}>{sample.name}</span>
          )}
        </div>
        <figcaption className="vh">{m.clip ? 'A recording of the sample on a laptop' : 'The sample on a laptop'}</figcaption>
      </figure>
      {m.phone && (
        <figure className={s.phone}>
          <div className={s.phoneIn}>
            <Picture img={m.phone} alt={`The first screen of the ${sample.name} website on a phone`} sizes="(min-width: 900px) 250px, 28vw" priority imgClassName={s.fill} />
          </div>
          <figcaption className="vh">The same sample on a phone</figcaption>
        </figure>
      )}
    </div>
  )
}
