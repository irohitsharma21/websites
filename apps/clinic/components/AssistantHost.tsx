'use client'
// The assistant's code and knowledge base are fetched only when someone first asks for it.
import dynamic from 'next/dynamic'
import { useCallback, useEffect, useRef, useState } from 'react'
import { T } from './T'
import { IconAsk } from './Icons'
import s from './assistant.module.css'

const AssistantPanel = dynamic(() => import('./AssistantPanel'), { ssr: false })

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

  // the header has its own "Ask a question"; the floating one appears once the header has scrolled away
  const [far, setFar] = useState(false)
  useEffect(() => {
    const on = () => setFar(window.scrollY > 320)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])

  useEffect(() => {
    window.addEventListener('tasalli-ask', show)
    return () => window.removeEventListener('tasalli-ask', show)
  }, [show])

  return (
    <>
      <button type="button" className={`${s.launch} ${far ? '' : s.launchOff}`} onClick={show} aria-haspopup="dialog">
        <IconAsk />
        <T en="Ask a question" hi="सवाल पूछें" />
      </button>
      {wanted && <AssistantPanel open={open} onClose={hide} />}
    </>
  )
}
