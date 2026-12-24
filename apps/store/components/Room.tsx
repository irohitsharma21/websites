'use client'
// All twelve lamps in one rendered room. The room brightens with every lamp that is on anywhere on the site.
import { useEffect, useRef } from 'react'
import { Picture, type ImgEntry } from '@rohit/kit/picture'
import imagesJson from '@/content/images.json'
import { lamps } from '@/content/lamps'
import { useShop } from '@/lib/shop'
import ui from './ui.module.css'
import s from '@/app/home.module.css'

const images = imagesJson as unknown as Record<string, ImgEntry>

let reached = false // once per page load

export function Room() {
  const { lit, allOn, allOff, ready } = useShop()
  const stage = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = stage.current
    if (!el || !ready || reached) return
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      reached = true
      io.disconnect()
      allOn()
    }, { threshold: 0.45 })
    io.observe(el)
    return () => io.disconnect()
  }, [ready, allOn])
  const pan = useRef<HTMLDivElement>(null)
  const off = images['room/room-off']
  const on = images['room/room-on']
  useEffect(() => {
    const el = pan.current
    if (el) el.scrollLeft = (el.scrollWidth - el.clientWidth) / 2
  }, [])
  if (!off || !on) return null
  const n = lit.length
  const all = n >= lamps.length
  const sizes = '(min-width: 900px) 100vw, 180vw'
  return (
    <section className={`night ${s.room}`} aria-labelledby="room">
      <div className={s.roomHead}>
        <h2 id="room">All twelve, in one room.</h2>
        <p>{n === 0 ? 'Nobody has switched anything on yet.' : all ? 'Every lamp in the shop is on.' : `${n} of ${lamps.length} on. The room follows the page.`}</p>
      </div>
      <div className={s.roomStage} ref={stage}>
        <div className={s.roomPan} ref={pan} tabIndex={0} role="img" aria-label="A long console with five table lamps, two floor lamps, three pendants and two wall lights, in a plum room">
          <div className={s.roomPic}>
            <Picture img={off} alt="" sizes={sizes} placeholder="none" imgClassName={s.roomImg} draggable={false} />
            <Picture img={on} alt="" sizes={sizes} placeholder="none" className={s.roomOn} imgClassName={s.roomImg} style={{ opacity: Math.min(1, n / lamps.length) }} draggable={false} />
          </div>
        </div>
        <div className={s.master}>
          <span>{all ? 'All off' : 'All twelve on'}</span>
          <button type="button" role="switch" aria-checked={all} aria-label="All twelve lamps" className={`${ui.switch} ${ui.big}`} onClick={all ? allOff : allOn}>
            <span className={ui.rocker} aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  )
}
