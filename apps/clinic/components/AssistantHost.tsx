'use client'
// The assistant's code and knowledge base are fetched only when someone first asks for it.
import dynamic from 'next/dynamic'
import { useCallback, useEffect, useRef, useState } from 'react'
import { T } from './T'
import { IconAsk } from './Icons'
import s from './assistant.module.css'

const AssistantPanel = dynamic(() => import('./AssistantPanel'), { ssr: false })

const KEEP_CLEAR =
  'main a[href], main button, main input, main select, main textarea, main summary, main label, main .num, footer a[href]'

export function AssistantHost() {
  const [wanted, setWanted] = useState(false)
  const [open, setOpen] = useState(false)
  const opener = useRef<HTMLElement | null>(null)

  const show = useCallback(() => {
    opener.current = document.activeElement as HTMLElement | null
    setWanted(true)
    setOpen(true)
  }, [])
  const hide = useCallback(() => {
    setOpen(false)
    opener.current?.focus?.()
  }, [])

  // The header has its own "Ask a question". The floating one appears once the header has scrolled away,
  // and only while the corner it sits in is free: it never lies over a link, a button, a field or a fee.
  const [clear, setClear] = useState(false)
  const launch = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    let frame = 0
    let settle = 0
    const free = () => {
      const el = launch.current
      if (!el || window.scrollY <= 320 || !el.offsetWidth) return false
      const css = getComputedStyle(el)
      const gap = 14
      const right = document.documentElement.clientWidth - parseFloat(css.right) + gap
      const bottom = window.innerHeight - parseFloat(css.bottom) + gap
      const left = right - el.offsetWidth - gap * 2
      const top = bottom - el.offsetHeight - gap * 2
      return !Array.from(document.querySelectorAll(KEEP_CLEAR)).some((n) => {
        const r = n.getBoundingClientRect()
        return r.width > 0 && r.height > 0 && r.right > left && r.left < right && r.bottom > top && r.top < bottom
      })
    }
    // hide at once, come back only when the page has settled
    const check = () => {
      frame = 0
      if (!free()) setClear(false)
      window.clearTimeout(settle)
      settle = window.setTimeout(() => setClear(free()), 180)
    }
    const on = () => {
      if (!frame) frame = requestAnimationFrame(check)
    }
    on()
    const events = ['scroll', 'click', 'transitionend'] as const
    events.forEach((e) => document.addEventListener(e, on, { passive: true, capture: true }))
    window.addEventListener('resize', on)
    const size = new ResizeObserver(on)
    size.observe(document.body)
    return () => {
      cancelAnimationFrame(frame)
      window.clearTimeout(settle)
      events.forEach((e) => document.removeEventListener(e, on, { capture: true }))
      window.removeEventListener('resize', on)
      size.disconnect()
    }
  }, [])

  useEffect(() => {
    window.addEventListener('tasalli-ask', show)
    return () => window.removeEventListener('tasalli-ask', show)
  }, [show])

  return (
    <>
      <button ref={launch} type="button" className={`${s.launch} ${clear ? '' : s.launchOff}`} onClick={show} aria-haspopup="dialog">
        <IconAsk />
        <T en="Ask a question" hi="सवाल पूछें" />
      </button>
      {wanted && <AssistantPanel open={open} onClose={hide} />}
    </>
  )
}
