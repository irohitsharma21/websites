'use client'
// The button that opens the website assistant. The panel, the answering engine and the knowledge base are
// only downloaded when someone first opens it.
import dynamic from 'next/dynamic'
import { usePathname } from 'next/navigation'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useCovered } from '@/lib/clear-space'
import s from './assistant.module.css'

const Panel = dynamic(() => import('./Panel').then((m) => m.Panel), { ssr: false })

const PLACE = { right: 24, bottom: 24 }

export function AssistantLauncher() {
  const pathname = usePathname() ?? '/'
  const [wanted, setWanted] = useState(false)
  const [open, setOpen] = useState(false)
  const [away, setAway] = useState(false)
  const [small, setSmall] = useState(false)
  const [passing, setPassing] = useState(false)
  const btn = useRef<HTMLButtonElement>(null)
  const covering = useCovered(btn, PLACE)

  useEffect(() => {
    // tuck the launcher away while someone is typing in a form on a small screen, and shorten it once they scroll
    const onFocus = () => {
      const el = document.activeElement
      const typing = el instanceof HTMLElement && /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName) && !el.closest('[data-assistant]') && (el as HTMLInputElement).type !== 'range' && (el as HTMLInputElement).type !== 'checkbox' && (el as HTMLInputElement).type !== 'radio'
      setAway(typing && window.matchMedia('(max-width: 760px)').matches)
    }
    let raf = 0
    let last = window.scrollY
    const onScroll = () => {
      if (raf) return
      raf = requestAnimationFrame(() => {
        raf = 0
        const y = window.scrollY
        setSmall(y > 240)
        // on a phone it steps aside while you read down the page, and returns on the way back up
        if (Math.abs(y - last) > 6) {
          setPassing(y > last && y > 240 && window.matchMedia('(max-width: 760px)').matches)
          last = y
        }
      })
    }
    document.addEventListener('focusin', onFocus)
    document.addEventListener('focusout', onFocus)
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => {
      document.removeEventListener('focusin', onFocus)
      document.removeEventListener('focusout', onFocus)
      window.removeEventListener('scroll', onScroll)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [])

  useEffect(() => {
    const ask = () => {
      setWanted(true)
      setOpen(true)
    }
    window.addEventListener('surmai:ask', ask)
    return () => window.removeEventListener('surmai:ask', ask)
  }, [])

  const close = useCallback(() => setOpen(false), [])
  // following one of the assistant's links closes the panel so the page it opened can be seen
  useEffect(() => {
    setOpen(false)
  }, [pathname])

  if (pathname.startsWith('/og')) return null

  return (
    <>
      <button
        ref={btn}
        type="button"
        className={s.launcher}
        data-open={open}
        data-away={away || passing}
        data-aside={covering}
        data-small={small || pathname.startsWith('/visit')}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label="Ask about Surmai"
        onClick={() => {
          setWanted(true)
          setOpen(true)
        }}
      >
        <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
          <path d="M1.5 2.5h15v10h-8l-4 3.5v-3.5h-3z" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="miter" />
        </svg>
        <span className={s.launcherFull}>Ask about Surmai</span>
        <span className={s.launcherShort} aria-hidden="true">
          Ask
        </span>
      </button>
      {wanted && <Panel open={open} onClose={close} />}
    </>
  )
}
