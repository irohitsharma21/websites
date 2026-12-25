'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import type { LocalAudioTrack, Room } from 'livekit-client'
import s from './live.module.css'
import { liveAvailable, VOICE_TOKEN_URL } from './available'

type Phase = 'idle' | 'asking' | 'connecting' | 'ringing' | 'live' | 'ended'
type Problem = 'mic-denied' | 'no-mic' | 'busy' | 'ip-limit' | 'daily-cap' | 'down' | 'not-set-up' | 'no-answer' | 'unsupported'
type End = 'you' | 'time' | 'left' | 'dropped'
type Line = { id: string; who: 'agent' | 'caller'; text: string }
type Ticket = { url?: string; token?: string; maxSeconds?: number; error?: string }

const PROBLEM: Record<Problem, string> = {
  'mic-denied': 'The microphone is blocked. Allow it in your browser’s site settings, then press the button again. Nothing was sent.',
  'no-mic': 'No microphone was found on this device. Nothing was sent.',
  busy: 'All lines are busy. Try again in a minute or two.',
  'ip-limit': 'You have used your calls for this hour. Come back a little later.',
  'daily-cap': 'The line has taken all its calls for today. Come back tomorrow.',
  down: 'The line is not answering right now. Try again in a minute. Your microphone is off.',
  'not-set-up': 'The live line is not set up yet. Your microphone is off.',
  'no-answer': 'Nobody picked up. The agent may be waking up: try once more. Your microphone is off.',
  unsupported: 'This browser cannot make a live call. Try a current Chrome, Edge, Safari or Firefox.',
}
const ENDED: Record<End, string> = {
  you: 'Call ended. Your microphone is off.',
  time: 'Time is up, the call ended by itself. Your microphone is off.',
  left: 'The call ended because you left this tab. Your microphone is off.',
  dropped: 'The line closed. Your microphone is off.',
}
const clock = (n: number) => `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}`

/** A real call to a live voice agent. Renders nothing unless NEXT_PUBLIC_VOICE_LIVE is "1". */
export function LiveCall({ business = 'Baarah Chulhe', seconds = 90 }: { business?: string; seconds?: number }) {
  const [phase, setPhase] = useState<Phase>('idle')
  const [problem, setProblem] = useState<Problem | null>(null)
  const [end, setEnd] = useState<End | null>(null)
  const [left, setLeft] = useState<number | null>(null)
  const [lines, setLines] = useState<Line[]>([])
  const [speaking, setSpeaking] = useState<Line['who'] | null>(null)
  const [mic, setMic] = useState(false)

  const phaseRef = useRef<Phase>('idle')
  const run = useRef(0)
  const roomRef = useRef<Room | null>(null)
  const trackRef = useRef<LocalAudioTrack | null>(null)
  const els = useRef<HTMLMediaElement[]>([])
  const tick = useRef(0)
  const ring = useRef(0)
  const abort = useRef<AbortController | null>(null)
  const holder = useRef<HTMLDivElement>(null)
  const logRef = useRef<HTMLDivElement>(null)

  const go = useCallback((p: Phase) => {
    phaseRef.current = p
    setPhase(p)
  }, [])

  /** Always: close the room, stop the microphone, stop the sound, stop the clocks. */
  const release = useCallback(() => {
    run.current++
    abort.current?.abort()
    abort.current = null
    window.clearInterval(tick.current)
    window.clearTimeout(ring.current)
    const room = roomRef.current
    roomRef.current = null
    if (room) {
      try {
        room.removeAllListeners()
      } catch {}
      void room.disconnect().catch(() => {})
    }
    const track = trackRef.current
    trackRef.current = null
    if (track) {
      try {
        track.stop()
        track.mediaStreamTrack.stop()
      } catch {}
    }
    for (const el of els.current) {
      try {
        el.pause()
        el.srcObject = null
        el.remove()
      } catch {}
    }
    els.current = []
    setMic(false)
    setSpeaking(null)
  }, [])

  const finish = useCallback(
    (why: End) => {
      release()
      setEnd(why)
      go('ended')
    },
    [release, go],
  )
  const fail = useCallback(
    (why: Problem) => {
      release()
      setLeft(null)
      setProblem(why)
      go('idle')
    },
    [release, go],
  )

  const start = useCallback(async () => {
    if (phaseRef.current !== 'idle' && phaseRef.current !== 'ended') return
    release()
    const my = ++run.current
    setProblem(null)
    setEnd(null)
    setLines([])
    setLeft(null)
    if (!navigator.mediaDevices?.getUserMedia || !('RTCPeerConnection' in window)) return fail('unsupported')

    // 1. the microphone, asked for only now
    go('asking')
    let lk: typeof import('livekit-client')
    let track: LocalAudioTrack
    try {
      lk = await import('livekit-client')
      track = await lk.createLocalAudioTrack({ echoCancellation: true, noiseSuppression: true, autoGainControl: true })
    } catch (e) {
      if (run.current !== my) return
      const name = (e as { name?: string } | null)?.name ?? ''
      return fail(name === 'NotFoundError' || name === 'DevicesNotFoundError' || name === 'OverconstrainedError' ? 'no-mic' : 'mic-denied')
    }
    if (run.current !== my) {
      track.stop()
      return
    }
    trackRef.current = track
    setMic(true)

    // 2. a line: one short-lived token for one new room
    go('connecting')
    let ticket: Ticket
    try {
      const ac = new AbortController()
      abort.current = ac
      const timer = window.setTimeout(() => ac.abort(), 15000)
      const r = await fetch(VOICE_TOKEN_URL, { method: 'POST', signal: ac.signal, cache: 'no-store' })
      window.clearTimeout(timer)
      ticket = (await r.json().catch(() => ({}))) as Ticket
      if (run.current !== my) return
      if (r.status === 429) return fail(ticket.error === 'ip_limit' ? 'ip-limit' : ticket.error === 'daily_cap' ? 'daily-cap' : 'busy')
      if (!r.ok || !ticket.url || !ticket.token) return fail(ticket.error === 'not_configured' ? 'not-set-up' : 'down')
    } catch {
      if (run.current === my) fail('down')
      return
    }

    // 3. the clock starts when the agent picks up (a sleeping agent takes up to 20 seconds to wake, and that wait
    //    is not the caller's time), and the call hangs up by itself at zero
    const cap = Math.max(5, Math.min(600, Number(ticket.maxSeconds) || seconds))
    setLeft(cap)
    let ticking = false
    const startClock = () => {
      if (ticking) return
      ticking = true
      const endAt = performance.now() + cap * 1000
      tick.current = window.setInterval(() => {
        const now = Math.max(0, Math.ceil((endAt - performance.now()) / 1000))
        setLeft(now)
        if (now <= 0) finish('time')
      }, 250)
    }
    ring.current = window.setTimeout(() => {
      if (phaseRef.current !== 'live') fail('no-answer')
    }, 40000)

    // 4. the room
    const room = new lk.Room({ adaptiveStream: false, dynacast: false })
    roomRef.current = room
    room.on(lk.RoomEvent.TrackSubscribed, (t) => {
      if (run.current !== my || t.kind !== lk.Track.Kind.Audio) return
      const el = t.attach()
      els.current.push(el)
      holder.current?.appendChild(el)
      void el.play().catch(() => {})
      window.clearTimeout(ring.current)
      startClock()
      go('live')
    })
    room.on(lk.RoomEvent.ActiveSpeakersChanged, (list) => {
      if (run.current !== my) return
      const first = list[0]
      setSpeaking(!first ? null : first.identity === room.localParticipant.identity ? 'caller' : 'agent')
    })
    room.on(lk.RoomEvent.Disconnected, () => {
      if (run.current !== my) return
      // a line that never connected is "not answering"; one that was up has "closed"
      if (phaseRef.current === 'ringing' || phaseRef.current === 'live') finish('dropped')
      else fail('down')
    })
    // live words for both sides, as the agent's side writes them
    room.registerTextStreamHandler('lk.transcription', async (reader, from) => {
      const id = reader.info.attributes?.['lk.segment_id'] || reader.info.id
      const who: Line['who'] = from.identity === room.localParticipant.identity ? 'caller' : 'agent'
      let text = ''
      const put = () => {
        if (run.current !== my || !text.trim()) return
        setLines((prev) => {
          const i = prev.findIndex((l) => l.id === id)
          if (i < 0) return [...prev, { id, who, text }].slice(-40)
          const next = prev.slice()
          next[i] = { id, who, text }
          return next
        })
      }
      try {
        for await (const chunk of reader) {
          text += chunk
          put()
        }
      } catch {}
      put()
    })
    try {
      await room.connect(ticket.url, ticket.token)
      if (run.current !== my) return
      await room.localParticipant.publishTrack(track, { source: lk.Track.Source.Microphone })
      if (run.current !== my) return
      void room.startAudio().catch(() => {})
      if ((phaseRef.current as Phase) === 'connecting') go('ringing')
    } catch {
      if (run.current === my) fail('down')
    }
  }, [release, go, fail, finish, seconds])

  // leaving the page or hiding the tab ends the call and frees the microphone
  useEffect(() => {
    const busy = () => phaseRef.current !== 'idle' && phaseRef.current !== 'ended'
    const leave = () => {
      if (busy()) finish('left')
    }
    const hide = () => {
      if (document.hidden && busy()) finish('left')
    }
    window.addEventListener('pagehide', leave)
    document.addEventListener('visibilitychange', hide)
    return () => {
      window.removeEventListener('pagehide', leave)
      document.removeEventListener('visibilitychange', hide)
      release()
    }
  }, [finish, release])

  useEffect(() => {
    const el = logRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [lines])

  if (!liveAvailable) return null

  const active = phase !== 'idle' && phase !== 'ended'
  const status = problem
    ? PROBLEM[problem]
    : phase === 'asking'
      ? 'Asking for your microphone…'
      : phase === 'connecting'
        ? 'Getting a line…'
        : phase === 'ringing'
          ? 'Ringing. The agent can take up to 20 seconds to pick up.'
          : phase === 'live'
            ? speaking === 'agent'
              ? 'The agent is speaking. You can talk over it.'
              : 'You are connected. Go ahead and talk.'
            : phase === 'ended' && end
              ? ENDED[end]
              : 'Your microphone is asked for only when you press the button.'

  return (
    <section className={s.live} data-phase={phase} data-problem={problem ?? undefined} data-end={end ?? undefined} data-mic={mic ? 'on' : 'off'} data-left={left ?? undefined} aria-labelledby="live-call-h">
      <div className={`wrap ${s.in}`}>
        <div className={s.side}>
          <p className={s.kicker}>
            <span className={s.dot} aria-hidden="true" /> Live · not a script
          </p>
          <h2 id="live-call-h" className={s.h}>
            Now call it <span>yourself.</span>
          </h2>
          <p className={s.sub}>
            Press the button, allow the microphone and talk to the agent of <b>{business}</b>, a made-up restaurant. Speak Hindi, English or Hinglish. Ask for a table. The call ends by itself after {seconds} seconds.
          </p>

          <div className={s.row}>
            {active ? (
              <button type="button" className={s.hang} onClick={() => finish('you')}>
                <span className={s.icon} aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 9c-3.1 0-6 .7-8.4 2a2 2 0 0 0-1 2.2l.5 2.1a1.5 1.5 0 0 0 1.9 1.1l3-.9a1.5 1.5 0 0 0 1-1.5v-1.6a12 12 0 0 1 6 0V14a1.5 1.5 0 0 0 1 1.5l3 .9a1.5 1.5 0 0 0 1.9-1.1l.5-2.1a2 2 0 0 0-1-2.2C18 9.700 15.100 9 12 9Z" />
                  </svg>
                </span>
                Hang up
              </button>
            ) : (
              <button type="button" className={s.call} onClick={start}>
                <span className={s.icon} aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor" />
                    <path d="M5.500 11a6.500 6.500 0 0 0 13 0M12 17.500V21" />
                  </svg>
                </span>
                {phase === 'ended' || problem ? 'Call again' : 'Talk to the agent'}
              </button>
            )}
            <p className={s.clock} role="timer" aria-label="Time left on the call" data-low={left !== null && left <= 10 ? true : undefined}>
              <b>{clock(left ?? seconds)}</b>
              <span>{active && left !== null ? 'left' : 'per call'}</span>
            </p>
          </div>

          <div className={s.whoRow} aria-hidden="true">
            <span className={s.who} data-who="caller" data-on={speaking === 'caller' || undefined}>
              <i /> You
            </span>
            <span className={s.who} data-who="agent" data-on={speaking === 'agent' || undefined}>
              <i /> Agent
            </span>
            <span className={s.micState} data-on={mic || undefined}>
              Microphone {mic ? 'on' : 'off'}
            </span>
          </div>
          <p className={s.status} role="status" data-bad={problem ? true : undefined}>
            {status}
          </p>
        </div>

        <div className={s.talk}>
          <h3 className={s.small}>What is said, live</h3>
          <div className={s.log} ref={logRef} role="log" aria-live="polite" aria-label="Live call transcript" tabIndex={0}>
            {lines.length === 0 ? <p className={s.empty}>{active ? 'The words appear here as you both speak.' : 'Your call appears here, word by word.'}</p> : null}
            {lines.map((l) => (
              <p key={l.id} className={s.line} data-who={l.who}>
                <b>{l.who === 'agent' ? 'Agent' : 'You'}</b>
                <span>{l.text}</span>
              </p>
            ))}
          </div>
        </div>
      </div>
      <p className={`wrap ${s.honest}`}>
        <b>This is a live AI model.</b> You are talking to Google Gemini, running on LiveKit, speaking for a made-up business. No real table is booked. Your voice is sent to LiveKit and Google to be processed for the call. This site stores nothing.
      </p>
      <div ref={holder} hidden />
    </section>
  )
}
