'use client'
import { useEffect, useRef, useState } from 'react'
import s from './stage.module.css'

interface Props {
  mp4: string
  webm?: string
  poster?: string
  w: number
  h: number
  label: string
}

/** Silent recording: poster first, plays only while it is on screen, never on data saver or reduced motion. */
export function Clip({ mp4, webm, poster, w, h, label }: Props) {
  const ref = useRef<HTMLVideoElement>(null)
  const userPaused = useRef(false)
  const [playing, setPlaying] = useState(false)
  const [started, setStarted] = useState(false)
  /** null until we know whether this visitor allows automatic play. */
  const [auto, setAuto] = useState<boolean | null>(null)

  useEffect(() => {
    const v = ref.current
    if (!v) return
    const nav = navigator as Navigator & { connection?: { saveData?: boolean }; deviceMemory?: number }
    const allow = !nav.connection?.saveData && !(nav.deviceMemory && nav.deviceMemory <= 2) && !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    setAuto(allow)
    if (typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && e.intersectionRatio >= 0.4) {
          if (allow && !userPaused.current) v.play().catch(() => {})
        } else if (!v.paused) v.pause()
      },
      { threshold: [0, 0.4, 0.9] },
    )
    io.observe(v)
    const hide = () => {
      if (document.hidden && !v.paused) v.pause()
    }
    document.addEventListener('visibilitychange', hide)
    return () => {
      io.disconnect()
      document.removeEventListener('visibilitychange', hide)
    }
  }, [])

  const toggle = () => {
    const v = ref.current
    if (!v) return
    if (v.paused) {
      userPaused.current = false
      v.play().catch(() => {})
    } else {
      userPaused.current = true
      v.pause()
    }
  }

  return (
    <>
      <video
        ref={ref}
        className={s.fill}
        muted
        playsInline
        loop
        preload="none"
        poster={poster}
        width={w}
        height={h}
        aria-label={label}
        onPlay={() => {
          setPlaying(true)
          setStarted(true)
        }}
        onPause={() => setPlaying(false)}
      >
        {webm && <source src={webm} type="video/webm" />}
        <source src={mp4} type="video/mp4" />
      </video>
      {auto === false && !started ? (
        <button type="button" className={`btn ${s.bigPlay}`} onClick={toggle}>
          <PlayIcon />
          Play the recording
        </button>
      ) : (
        <button type="button" className={s.toggle} onClick={toggle} aria-pressed={playing}>
          {playing ? <PauseIcon /> : <PlayIcon />}
          {playing ? 'Pause' : 'Play'}
        </button>
      )}
    </>
  )
}

const PlayIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
    <path d="M7 4.5v15l12-7.5z" />
  </svg>
)
const PauseIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
    <path d="M6 5h4.5v14H6zM13.5 5H18v14h-4.5z" />
  </svg>
)
