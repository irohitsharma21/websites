'use client'
import { useState } from 'react'
import { zoneFor } from '@/content/info'
import type { Lamp } from '@/content/lamps'
import { LampView, Switch } from './Lamp'
import s from './buy.module.css'

export function PinCheck() {
  const [pin, setPin] = useState('')
  const ok = /^[1-8]\d{5}$/.test(pin)
  const zone = ok ? zoneFor(pin) : null
  return (
    <div className={s.pin}>
      <label htmlFor="pin-check">How long to my PIN code?</label>
      <input id="pin-check" inputMode="numeric" maxLength={6} placeholder="110001" value={pin} onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))} aria-describedby="pin-out" />
      <p id="pin-out" aria-live="polite">
        {zone ? `${zone.days} after dispatch.` : pin.length === 6 ? 'That does not look like an Indian PIN code.' : 'Type six digits.'}
      </p>
    </div>
  )
}

export function LoneLamp({ lamp }: { lamp: Lamp }) {
  return (
    <div className={s.lostLamp}>
      <LampView lamp={lamp} sizes="(min-width: 800px) 420px, 100vw" />
      <Switch lamp={lamp} big />
    </div>
  )
}
