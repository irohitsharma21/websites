'use client'
// The launcher is all that loads with the page. The chat panel, the engine and the knowledge base
// arrive in their own chunk the first time the visitor opens (or hovers) the button.
import dynamic from 'next/dynamic'
import { usePathname } from 'next/navigation'
import { useCallback, useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from 'react'
import s from './AssistantMount.module.css'

function Opening() {
  return (
    <div className={s.opening} role="status">
      <span className={s.dots} aria-hidden="true">
        <i />
        <i />
        <i />
      </span>
      Opening the assistant…
    </div>
  )
}

const loadPanel = () => import('./AssistantPanel')
const Panel = dynamic(loadPanel, { ssr: false, loading: Opening })

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), textarea, select, [tabindex]:not([tabindex="-1"])'

const GAP = 6
function coversSomething(btn: HTMLElement): boolean {
  const b = btn.getBoundingClientRect()
  const hit = (r: DOMRect) => r.width > 1 && r.right > b.left - GAP && r.left < b.right + GAP && r.bottom > b.top - GAP && r.top < b.bottom + GAP
  const seen = new Set<Element>()
  for (let i = 0; i <= 4; i++) {
    for (let j = 0; j <= 4; j++) {
      const x = b.left - GAP + ((b.width + 2 * GAP) * i) / 4
      const y = b.top - GAP + ((b.height + 2 * GAP) * j) / 4
      for (const el of document.elementsFromPoint(x, y)) {
        if (seen.has(el) || btn.contains(el)) continue
        seen.add(el)
        if (el.closest('[aria-hidden="true"]:not([data-read]), #assistant-panel')) continue
        if (el.matches('a, button, input, textarea, select, summary, [data-clear]') && hit(el.getBoundingClientRect())) return true
        for (const node of el.childNodes) {
          if (node.nodeType !== Node.TEXT_NODE || !node.textContent?.trim()) continue
          const range = document.createRange()
          range.selectNodeContents(node)
          for (const r of range.getClientRects()) if (hit(r)) return true
        }
      }
    }
  }
  return false
}

export default function AssistantMount() {
  const pathname = usePathname() ?? '/'
  const [open, setOpen] = useState(false)
  const [wanted, setWanted] = useState(false)
  const btnRef = useRef<HTMLButtonElement>(null)
  const shellRef = useRef<HTMLDivElement>(null)

  const close = useCallback((refocus = true) => {
    setOpen(false)
    if (refocus) btnRef.current?.focus({ preventScroll: true })
  }, [])
  const show = useCallback(() => {
    setWanted(true)
    setOpen(true)
  }, [])

  // Any page can open the assistant: window.dispatchEvent(new Event('aathpehar:assistant-open'))
  useEffect(() => {
    window.addEventListener('aathpehar:assistant-open', show)
    return () => window.removeEventListener('aathpehar:assistant-open', show)
  }, [show])

  // Escape closes when focus is in the panel or on the launcher (it must not steal Escape from the page).
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      const el = document.activeElement
      if (el === btnRef.current || (el && shellRef.current?.contains(el))) {
        e.preventDefault()
        close()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open, close])

  // Keep the sheet above the on-screen keyboard on phones.
  useEffect(() => {
    const vv = window.visualViewport
    const el = shellRef.current
    if (!open || !vv || !el) return
    const update = () => {
      el.style.setProperty('--kb', `${Math.max(0, Math.round(window.innerHeight - vv.height - vv.offsetTop))}px`)
      el.style.setProperty('--vvh', `${Math.round(vv.height)}px`)
    }
    update()
    vv.addEventListener('resize', update)
    vv.addEventListener('scroll', update)
    return () => {
      vv.removeEventListener('resize', update)
      vv.removeEventListener('scroll', update)
    }
  }, [open])

  // The button never sits on something a guest is reading: if words, a price or a control are under it,
  // it steps aside, and comes back as soon as the space is clear (or when it gets keyboard focus).
  const [aside, setAside] = useState(false)
  useEffect(() => {
    const btn = btnRef.current
    if (!btn || pathname.startsWith('/og')) return
    let last = 0
    let timer = 0
    const check = () => {
      last = performance.now()
      setAside(coversSomething(btn))
    }
    const later = () => {
      window.clearTimeout(timer)
      if (performance.now() - last > 160) check()
      else timer = window.setTimeout(check, 170)
    }
    check()
    // once more when fonts and late content have settled
    const settle = window.setTimeout(check, 1200)
    window.addEventListener('scroll', later, { passive: true })
    window.addEventListener('resize', later)
    document.addEventListener('click', later)
    return () => {
      window.clearTimeout(timer)
      window.clearTimeout(settle)
      window.removeEventListener('scroll', later)
      window.removeEventListener('resize', later)
      document.removeEventListener('click', later)
    }
  }, [pathname])

  const trap = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'Tab') return
    const items = Array.from(e.currentTarget.querySelectorAll<HTMLElement>(FOCUSABLE)).filter((el) => el.offsetParent !== null)
    if (!items.length) return
    const first = items[0]
    const last = items[items.length - 1]
    const active = document.activeElement
    if (e.shiftKey && (active === first || !e.currentTarget.contains(active))) {
      e.preventDefault()
      last.focus()
    } else if (!e.shiftKey && active === last) {
      e.preventDefault()
      first.focus()
    }
  }

  if (pathname.startsWith('/og')) return null
  const lift = pathname.startsWith('/book')

  return (
    <>
      <button
        ref={btnRef}
        type="button"
        className={`${s.launcher}${lift ? ` ${s.lift}` : ''}`}
        data-open={open}
        data-aside={aside && !open ? '' : undefined}
        aria-expanded={open}
        aria-controls="assistant-panel"
        aria-label={open ? 'Close the website assistant' : 'Ask the website assistant'}
        onClick={() => (open ? close(false) : show())}
        onPointerEnter={() => void loadPanel()}
        onFocus={() => void loadPanel()}
      >
        {open ? (
          <svg className={s.icon} viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
            <path d="M6.5 6.5l11 11M17.5 6.5l-11 11" />
          </svg>
        ) : (
          <svg className={s.icon} viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9.6 5.4a2.4 2.4 0 0 1 4.8 0" />
            <path d="M8.2 8h7.6l-1.1-2.6H9.3z" />
            <path d="M8.9 8c-1.1 2.6-1.1 6.4 0 9h6.2c1.1-2.6 1.1-6.4 0-9" />
            <path d="M7.6 17h8.8v2.6H7.6z" />
            <path className={s.flame} d="M12 10.4c1.3 1.5 1.9 2.5 1.9 3.5a1.9 1.9 0 0 1-3.8 0c0-1 .6-2 1.9-3.5z" stroke="none" />
          </svg>
        )}
        <span className={s.label}>{open ? 'Close' : 'Ask'}</span>
      </button>
      <div
        id="assistant-panel"
        ref={shellRef}
        className={s.shell}
        data-open={open}
        role="dialog"
        aria-modal="false"
        aria-label="Aath Pehar website assistant"
        inert={!open}
        onKeyDown={trap}
      >
        {wanted ? <Panel open={open} onClose={close} /> : null}
      </div>
    </>
  )
}
