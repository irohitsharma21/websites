'use client'
// Everything about one home: plan, areas, how its price is made up, and what to do next.
// A side panel on wide screens; a bottom sheet (a real modal dialog) on phones.
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { formatINR } from '@rohit/kit/inr'
import { FlatPlan } from '@/components/plans/FlatPlan'
import { FloorPlate } from '@/components/plans/FloorPlate'
import {
  PRICE_NOTE,
  bandOfLevel,
  facingLabel,
  facingView,
  formatCr,
  formatSqft,
  homeTypes,
  nearestAvailable,
  ordinal,
  priceBuildUp,
  statusLabel,
  type Home,
} from '@/content/homes'
import { project } from '@/content/project'
import { useModal } from '@/lib/dialog'
import s from './sheet.module.css'

type CopyState = 'idle' | 'copied' | 'failed'

async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text)
      return true
    }
  } catch {
    /* fall through to the old way */
  }
  try {
    const ta = document.createElement('textarea')
    ta.value = text
    ta.setAttribute('readonly', '')
    ta.style.position = 'fixed'
    ta.style.opacity = '0'
    document.body.appendChild(ta)
    ta.select()
    const ok = document.execCommand('copy')
    ta.remove()
    return ok
  } catch {
    return false
  }
}

export function FlatSheet({ home, modal, onClose, onPick }: { home: Home; modal: boolean; onClose: () => void; onPick: (id: string) => void }) {
  const ref = useRef<HTMLDivElement>(null)
  const [copy, setCopy] = useState<CopyState>('idle')
  const [closing, setClosing] = useState(false)
  const t = homeTypes[home.type]
  const band = bandOfLevel(home.level)
  const build = priceBuildUp(home)
  const near = home.status !== 'available' ? nearestAvailable(home) : undefined

  const requestClose = () => {
    if (!modal) return onClose()
    setClosing(true)
    window.setTimeout(onClose, 240)
  }
  useModal(ref, true, requestClose, { lockScroll: modal, trap: modal })

  useEffect(() => {
    if (copy === 'idle') return
    const id = window.setTimeout(() => setCopy('idle'), 2400)
    return () => window.clearTimeout(id)
  }, [copy])

  const share = async () => {
    const url = `${window.location.origin}/residences/?flat=${home.id}`
    setCopy((await copyText(url)) ? 'copied' : 'failed')
  }

  return (
    <>
      {modal && <div className={s.backdrop} data-closing={closing} onClick={requestClose} aria-hidden="true" />}
      <div
        ref={ref}
        className={s.sheet}
        data-modal={modal}
        data-closing={closing}
        data-lenis-prevent
        role={modal ? 'dialog' : 'region'}
        aria-modal={modal ? true : undefined}
        aria-labelledby="sheet-title"
        tabIndex={-1}
      >
        <div className={s.head}>
          <div>
            <h2 id="sheet-title" className={s.title} tabIndex={-1} data-autofocus>
              Home <span className="fig">{home.id}</span>
            </h2>
            <p className={s.where}>
              {t.name} · {ordinal(home.level)} floor · {facingLabel(home.facing)}
            </p>
          </div>
          <button type="button" className={s.close} onClick={requestClose} aria-label={`Close home ${home.id}`}>
            <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
              <path d="M3 3l12 12M15 3 3 15" fill="none" stroke="currentColor" strokeWidth="1.5" />
            </svg>
          </button>
        </div>

        <div className={s.priceRow}>
          <p className={s.state} data-status={home.status}>
            <span className={s.window} data-status={home.status} aria-hidden="true" />
            {statusLabel(home.status)}
          </p>
          <p className={`fig ${s.price}`} data-status={home.status}>
            {formatCr(home.price)}
          </p>
        </div>

        {home.status === 'sold' && (
          <div className={s.notice}>
            <p>
              This home is sold.
              {near ? (
                <>
                  {' '}
                  The closest one still available is <span className="fig">{near.id}</span>, on the {ordinal(near.level)} floor, at {formatCr(near.price)}.
                </>
              ) : null}
            </p>
            {near && (
              <button type="button" className="btn" onClick={() => onPick(near.id)}>
                Open {near.id}
              </button>
            )}
          </div>
        )}
        {home.status === 'hold' && (
          <div className={s.notice}>
            <p>
              On hold: another buyer has blocked this home for now. Book a visit and we will tell you if it is released.
              {near ? (
                <>
                  {' '}
                  The closest available match is <span className="fig">{near.id}</span> at {formatCr(near.price)}.
                </>
              ) : null}
            </p>
            {near && (
              <button type="button" className="btn" onClick={() => onPick(near.id)}>
                Open {near.id}
              </button>
            )}
          </div>
        )}

        <div className={s.actions}>
          {home.status === 'sold' ? (
            <Link className="btn btn--ink" href={near ? `/visit/?flat=${near.id}` : '/visit/'}>
              {near ? `Book a visit for ${near.id}` : 'Book a visit'}
            </Link>
          ) : (
            <Link className="btn btn--ink" href={`/visit/?flat=${home.id}`}>
              Book a visit for {home.id}
            </Link>
          )}
          <button type="button" className="btn" onClick={share} data-state={copy}>
            {copy === 'copied' ? 'Link copied' : copy === 'failed' ? 'Could not copy' : 'Copy link'}
          </button>
          <span className="visually-hidden" role="status">
            {copy === 'copied' ? `Link to home ${home.id} copied` : copy === 'failed' ? 'Copying failed. The link is in the address bar.' : ''}
          </span>
        </div>

        <div className={s.plan}>
          <FlatPlan type={home.type} unit={home.unit} />
          <Link className={`link ${s.planLink}`} href={`/plans/${t.slug}/`}>
            Full {t.name} plan and room sizes
          </Link>
        </div>

        <div className={s.floor}>
          <h3 className={s.h3}>
            On level <span className="fig">{home.level}</span>
          </h3>
          <FloorPlate level={home.level} selected={home.id} onSelect={(id) => id !== home.id && onPick(id)} />
          {home.type !== 'S' && <p className={s.fine}>Tap another home on this floor to open it.</p>}
        </div>

        <dl className={s.facts}>
          <div>
            <dt>Carpet area</dt>
            <dd className="fig">{formatSqft(home.carpet)}</dd>
          </div>
          <div>
            <dt>{t.outdoorLabel[0].toUpperCase() + t.outdoorLabel.slice(1)}</dt>
            <dd className="fig">{formatSqft(home.outdoor)}</dd>
          </div>
          <div>
            <dt>Bedrooms, bathrooms</dt>
            <dd className="fig">
              {t.beds}, {t.baths}
            </dd>
          </div>
          <div>
            <dt>Car parks</dt>
            <dd className="fig">{t.parking}, each with EV charging</dd>
          </div>
          <div>
            <dt>Floor</dt>
            <dd>
              <span className="fig">{home.level}</span> of 33 · {band.name}
            </dd>
          </div>
          <div>
            <dt>Looks at</dt>
            <dd>{facingView(home.facing)[0].toUpperCase() + facingView(home.facing).slice(1)}</dd>
          </div>
          <div>
            <dt>Possession</dt>
            <dd>{project.possession}</dd>
          </div>
        </dl>

        <div className={s.build}>
          <h3 className={s.h3}>How this price is made up</h3>
          <table className={s.buildTable}>
            <tbody>
              <tr>
                <th scope="row">
                  Base, level 2
                  <span className="fig">
                    {formatSqft(build.carpet)} × {formatINR(build.baseRate)}
                  </span>
                </th>
                <td className="fig">{formatCr(build.baseAmount)}</td>
              </tr>
              <tr>
                <th scope="row">
                  Floor rise
                  <span className="fig">
                    {build.floors} {build.floors === 1 ? 'level' : 'levels'} × ₹160 = {formatINR(build.riseRate)} per sq ft
                  </span>
                </th>
                <td className="fig">{formatCr(build.riseAmount)}</td>
              </tr>
              {build.facingAmount > 0 && (
                <tr>
                  <th scope="row">
                    South-east, ridge side
                    <span className="fig">2% on the above</span>
                  </th>
                  <td className="fig">{formatCr(build.facingAmount)}</td>
                </tr>
              )}
              <tr className={s.total}>
                <th scope="row">
                  Price
                  <span className="fig">rounded to ₹1 lakh · about {formatINR(build.effectiveRate)} per sq ft</span>
                </th>
                <td className="fig">{formatCr(build.total)}</td>
              </tr>
            </tbody>
          </table>
          <p className={s.fine}>{PRICE_NOTE}</p>
        </div>
      </div>
    </>
  )
}
