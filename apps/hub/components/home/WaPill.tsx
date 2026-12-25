'use client'
// A small WhatsApp button that stays in the corner of the home page once the street (and its header) has gone,
// and steps aside for the contact section, the footer, and any form or button it would sit on.
import { useEffect, useRef, useState } from 'react'
import { owner } from '@rohit/kit/owner'
import { IconChat } from '@/lib/icons'
import s from './WaPill.module.css'

export function WaPill({ href }: { href: string }) {
  const ref = useRef<HTMLAnchorElement>(null)
  const [on, setOn] = useState(false)

  useEffect(() => {
    const el = ref.current
    const main = document.getElementById('main')
    if (!el || !main || !('IntersectionObserver' in window)) return
    const stops = [main.previousElementSibling, document.getElementById('contact'), document.querySelector('body > footer')].filter((x): x is Element => Boolean(x))
    const seen = new Set<Element>()
    let ready = false
    let raf = 0
    const check = () => {
      raf = 0
      let show = ready && seen.size === 0
      if (show) {
        // never on top of something to type in or press
        const a = el.getBoundingClientRect()
        for (const c of main.querySelectorAll('form, input, textarea, select, button, .btn, [data-clear]')) {
          const b = c.getBoundingClientRect()
          if (b.width && b.height && b.left < a.right + 8 && b.right > a.left - 8 && b.top < a.bottom + 8 && b.bottom > a.top - 12) {
            show = false
            break
          }
        }
      }
      setOn(show)
    }
    const queue = () => {
      if (!raf) raf = requestAnimationFrame(check)
    }
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting) seen.add(e.target)
        else seen.delete(e.target)
      }
      ready = true
      queue()
    })
    stops.forEach((x) => io.observe(x))
    window.addEventListener('scroll', queue, { passive: true })
    window.addEventListener('resize', queue)
    return () => {
      io.disconnect()
      window.removeEventListener('scroll', queue)
      window.removeEventListener('resize', queue)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [])

  return (
    <a ref={ref} className={s.pill} data-on={on || undefined} href={href} target="_blank" rel="noopener">
      <IconChat />
      WhatsApp
      <span className="vh"> {owner.brand} (opens in a new tab)</span>
    </a>
  )
}
