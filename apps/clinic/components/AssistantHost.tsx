'use client'
// The assistant's code and knowledge base are fetched only when someone first asks for it.
import dynamic from 'next/dynamic'
import { useCallback, useEffect, useRef, useState } from 'react'
import { T } from './T'
import { IconAsk } from './Icons'
import s from './assistant.module.css'

const AssistantPanel = dynamic(() => import('./AssistantPanel'), { ssr: false })

// Things a visitor aims at. A small one (a link, a button, a row: short, or under 240px both ways) or any form field
// keeps the corner clear by its whole box.
// A large tile or card does not: only the words on it do, so the button may rest on its picture.
const CONTROLS = 'main a[href], main button, main summary, main input, main select, main textarea, footer a[href]'
const FIELDS = 'input, select, textarea'
const SMALL_W = 240
const SMALL_H = 120

interface Zone { left: number; top: number; right: number; bottom: number }
const touches = (r: DOMRect, z: Zone) => r.width > 0 && r.height > 0 && r.right > z.left && r.left < z.right && r.bottom > z.top && r.top < z.bottom
/** Drawn at all: not inside a closed <details>, not faded out, not hidden. */
const seen = (el: Element | null) => !!el && (typeof el.checkVisibility !== 'function' || el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }))

/** Is a small control or a form field inside the zone? */
function controlIn(z: Zone) {
  for (const n of document.querySelectorAll(CONTROLS)) {
    const r = n.getBoundingClientRect()
    if (touches(r, z) && (r.height < SMALL_H || (r.width < SMALL_W && r.height < SMALL_W) || n.matches(FIELDS)) && seen(n)) return true
  }
  return false
}

/** Is a line of writing inside the zone? Measured line by line, so a wide paragraph only counts where its words are. */
function wordsIn(z: Zone) {
  const range = document.createRange()
  for (const root of document.querySelectorAll('main, footer')) {
    if (!touches(root.getBoundingClientRect(), z)) continue
    const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
    for (let n = walk.nextNode(); n; n = walk.nextNode()) {
      if (!n.nodeValue?.trim()) continue
      range.selectNodeContents(n)
      if (Array.from(range.getClientRects()).some((r) => r.width > 1 && touches(r, z)) && seen(n.parentElement)) return true
    }
  }
  return false
}

/** Where the page's words end on the right: the content column's own edge, without its padding. */
function columnEdge() {
  const wrap = document.querySelector('main .wrap') ?? document.querySelector('.wrap')
  if (!wrap) return document.documentElement.clientWidth
  return wrap.getBoundingClientRect().right - parseFloat(getComputedStyle(wrap).paddingRight)
}

/** The full pill only where the side gutter holds it. Otherwise a round button, set in the gutter beside the column. */
function place(el: HTMLElement, pill: { width: number; right: number }) {
  const gutter = document.documentElement.clientWidth - columnEdge()
  if (!el.hasAttribute('data-compact')) {
    pill.width = el.offsetWidth
    pill.right = parseFloat(getComputedStyle(el).right) || 24
  }
  if (gutter >= pill.width + pill.right + 8) {
    if (el.hasAttribute('data-compact')) {
      el.removeAttribute('data-compact')
      el.style.right = ''
    }
    return
  }
  el.setAttribute('data-compact', '')
  el.style.right = `${Math.round(Math.min(pill.right, Math.max(4, (gutter - el.offsetWidth) / 2)))}px`
}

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
  // and only while the corner it sits in is free: it never lies over words, a small link or button, or a field.
  // Where the gutter beside the page is too narrow for the pill it is a round button in that gutter (place()).
  const [clear, setClear] = useState(false)
  const launch = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    let frame = 0
    let settle = 0
    const pill = { width: 0, right: 24 }
    const free = () => {
      const el = launch.current
      if (!el || !el.offsetWidth) return false
      place(el, pill)
      if (window.scrollY <= 320) return false
      const css = getComputedStyle(el)
      const gap = el.hasAttribute('data-compact') ? 4 : 6
      const right = document.documentElement.clientWidth - parseFloat(css.right) + gap
      const bottom = window.innerHeight - parseFloat(css.bottom) + gap
      const left = right - el.offsetWidth - gap * 2
      const top = bottom - el.offsetHeight - gap * 2
      const zone = { left, top, right, bottom }
      return !controlIn(zone) && !wordsIn(zone)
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
        <span className={s.word}>
          <T en="Ask a question" hi="सवाल पूछें" />
        </span>
      </button>
      {wanted && <AssistantPanel open={open} onClose={hide} />}
    </>
  )
}
