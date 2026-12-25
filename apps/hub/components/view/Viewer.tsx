'use client'
// A sample shown inside this site: a slim bar on top (back, what you are looking at, ask for one, open alone),
// and the sample itself below in a frame. The samples are untouched; the way back lives here.
import { useEffect, useState } from 'react'
import { IconBack, IconChat, IconOut } from '@/lib/icons'
import { markReturning, readPlace, type Place } from './place'
import s from './viewer.module.css'

export interface ViewerProps {
  slug: string
  name: string
  /** "website" or "app" */
  kind: string
  url: string
  wa: string
}

export function Viewer({ slug, name, kind, url, wa }: ViewerProps) {
  const home = `/websites/${slug}/`
  const [place, setPlace] = useState<Place | null>(null)
  const [device, setDevice] = useState<'full' | 'phone'>('full')
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const root = document.documentElement
    root.classList.add('viewing')
    setPlace(readPlace())
    // a frame that never reports (blocked, offline) must not hide behind the veil for ever
    const t = window.setTimeout(() => setReady(true), 7000)
    return () => {
      root.classList.remove('viewing')
      window.clearTimeout(t)
    }
  }, [])

  return (
    <div className={s.shell} data-viewer data-device={device} data-ready={ready ? '' : undefined}>
      <header className={s.bar}>
        <a className={s.back} href={place?.path ?? home} onClick={() => place && markReturning(place)} aria-label="Back to Revoraa">
          <IconBack />
          <span className={s.backWide}>Back to Revoraa</span>
          <span className={s.backNarrow}>Back</span>
        </a>

        <div className={s.what}>
          <h1 className={s.name}>{name}</h1>
          <p className={s.tag}>
            Sample {kind}
            <span className={s.tagMore}> · made-up business</span>
          </p>
        </div>

        <div className={s.devices} role="group" aria-label="Preview size">
          <button type="button" className={s.dev} aria-pressed={device === 'full'} onClick={() => setDevice('full')}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect x="3" y="4" width="18" height="12" rx="1.5" />
              <path d="M8 20h8M12 16v4" />
            </svg>
            <span>Full</span>
          </button>
          <button type="button" className={s.dev} aria-pressed={device === 'phone'} onClick={() => setDevice('phone')}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect x="7" y="2.5" width="10" height="19" rx="2" />
              <path d="M11 18.5h2" />
            </svg>
            <span>Phone</span>
          </button>
        </div>

        <a className={s.want} href={wa} target="_blank" rel="noopener" aria-label={`WhatsApp us about a ${kind} like this (opens in a new tab)`}>
          <IconChat />
          <span>Get one like this</span>
        </a>
        <a className={s.alone} href={url} target="_blank" rel="noopener" aria-label={`Open ${name} alone in a new tab`}>
          <IconOut />
          <span>New tab</span>
        </a>
      </header>

      <main id="main" className={s.stage}>
        <div className={s.veil} aria-hidden="true">
          <p className={s.veilName}>{name}</p>
          <p className={s.veilSay}>Opening the sample</p>
          <span className={s.veilBar} />
        </div>
        <div className={s.frame}>
          <iframe
            className={s.site}
            src={url}
            title={`${name}, sample ${kind}`}
            onLoad={() => setReady(true)}
            allow="fullscreen; clipboard-write; web-share; accelerometer; gyroscope; autoplay"
            allowFullScreen
          />
        </div>
      </main>
    </div>
  )
}
