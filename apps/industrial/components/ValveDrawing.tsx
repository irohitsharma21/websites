// General-arrangement drawings in datasheet language: ink on paper, left half in elevation,
// right half in section (swing check and strainer are full sections because they are not symmetric).
// Server-safe: no hooks, no client code. Geometry is hand-set in a 400 x 440 field, pipe axis at y = 310.
import type { CSSProperties } from 'react'
import s from './ValveDrawing.module.css'

export type DrawingKind = 'gate' | 'globe' | 'swing-check' | 'lift-check' | 'ball' | 'butterfly' | 'strainer'
export type EndKind = 'flanged' | 'screwed' | 'socket-weld' | 'wafer'
export interface ValveDrawingProps {
  kind: DrawingKind
  ends: EndKind
  variant?: 'full' | 'thumb'
  /** Accessible name; when absent the drawing is hidden from assistive technology. */
  label?: string
  className?: string
}

interface Ctx {
  full: boolean
  a: string
  b: string
  ends: EndKind
}
type Part = { c: Ctx }
/** Balloon: number, balloon x, balloon y, target x, target y. */
type B = [number, number, number, number, number]

const YC = 310
const O = `${s.outline} ${s.paper}`
const T = `${s.thin} ${s.paper}`

/** Cut metal: hatched in the full drawing, a light tint in the thumbnail. */
function cut(c: Ctx, d: string, alt = false) {
  return c.full ? (
    <path className={s.cut} style={{ fill: `url(#${alt ? c.b : c.a})` }} d={d} />
  ) : (
    <path className={s.cutThumb} d={d} />
  )
}

/** Length of the end hub measured in from the end face. */
function hub(e: EndKind): number {
  return e === 'flanged' ? 15 : e === 'screwed' ? 24 : 20
}

/** Section profile of one end: from (xN, neck radius) out to the face and back to (xN, bore radius). */
function endSec(e: EndKind, xN: number, xF: number, sg: 1 | -1, rn: number, rb: number): string {
  const d = xF > xN ? 1 : -1
  const y = (r: number) => YC + sg * r
  const x = (k: number) => xF - d * k
  if (e === 'flanged')
    return `L${x(15)} ${y(rn)} L${x(15)} ${y(rn + 28)} L${x(3)} ${y(rn + 28)} L${x(3)} ${y(rn + 11)} L${xF} ${y(rn + 11)} L${xF} ${y(rb)} L${xN} ${y(rb)}`
  if (e === 'screwed')
    return `L${x(24)} ${y(rn)} L${x(24)} ${y(rn + 7)} L${xF} ${y(rn + 7)} L${xF} ${y(rb + 4)} L${x(18)} ${y(rb + 4)} L${x(18)} ${y(rb)} L${xN} ${y(rb)}`
  return `L${x(20)} ${y(rn)} L${x(20)} ${y(rn + 5)} L${xF} ${y(rn + 5)} L${xF} ${y(rb + 6)} L${x(14)} ${y(rb + 6)} L${x(14)} ${y(rb)} L${xN} ${y(rb)}`
}

/** Left end in elevation (end face at xF, hub running to the right). */
function EndElev({ c, xF, rn }: Part & { xF: number; rn: number }) {
  if (c.ends === 'flanged')
    return (
      <g>
        <rect className={O} x={xF} y={YC - rn - 11} width={3} height={2 * (rn + 11)} />
        <rect className={O} x={xF + 3} y={YC - rn - 28} width={12} height={2 * (rn + 28)} />
        {c.full && (
          <path className={s.centre} d={`M${xF - 5} ${YC - rn - 19} H${xF + 21} M${xF - 5} ${YC + rn + 19} H${xF + 21}`} />
        )}
      </g>
    )
  if (c.ends === 'screwed') {
    const r = rn + 7
    return (
      <g>
        <rect className={O} x={xF} y={YC - r} width={24} height={2 * r} />
        <path className={s.thin} d={`M${xF} ${YC - r / 2} H${xF + 24} M${xF} ${YC + r / 2} H${xF + 24}`} />
      </g>
    )
  }
  return <rect className={O} x={xF} y={YC - rn - 5} width={20} height={2 * (rn + 5)} />
}

/** Bolt-hole centre ticks on sectioned flanges (right end; both ends for full sections). */
function ticks(c: Ctx, rn: number, both = false) {
  if (!c.full || c.ends !== 'flanged') return null
  const a = YC - rn - 19
  const b = YC + rn + 19
  return <path className={s.centre} d={`M279 ${a} H305 M279 ${b} H305${both ? ` M95 ${a} H121 M95 ${b} H121` : ''}`} />
}

function Dim({ x1, y1, x2, y2, t, below }: { x1: number; y1: number; x2: number; y2: number; t: string; below?: boolean }) {
  const h = y1 === y2
  const arrows = h
    ? `M${x1} ${y1} l8 -2.6 v5.2 z M${x2} ${y2} l-8 -2.6 v5.2 z`
    : `M${x1} ${y1} l-2.6 8 h5.2 z M${x2} ${y2} l-2.6 -8 h5.2 z`
  return (
    <g>
      <path className={s.dim} d={`M${x1} ${y1} L${x2} ${y2}`} />
      <path className={s.dimArrow} d={arrows} />
      <text
        className={s.dimText}
        x={h ? (x1 + x2) / 2 : x1 + 6}
        y={h ? (below ? y1 + 5 : y1 - 5) : (y1 + y2) / 2}
        dy={h ? (below ? '0.7em' : undefined) : '0.35em'}
        textAnchor={h ? 'middle' : 'start'}
      >
        {t}
      </text>
    </g>
  )
}

function Balloons({ list }: { list: B[] }) {
  return (
    <g>
      {list.map(([n, x, y, tx, ty]) => (
        <g key={n}>
          <path className={s.leader} d={`M${x} ${y} L${tx} ${ty}`} />
          <circle className={s.leaderDot} cx={tx} cy={ty} r={1.7} />
          <circle className={s.balloon} cx={x} cy={y} r={11} />
          <text className={s.balloonText} x={x} y={y} dy="0.35em" textAnchor="middle">
            {n}
          </text>
        </g>
      ))}
    </g>
  )
}

/** Bolted bonnet with outside screw and yoke, drawn for a body/bonnet joint at y = 232 and moved by dy. */
function TopWorks({ c, dy, stemTo, hw }: Part & { dy: number; stemTo: number; hw: number }) {
  return (
    <g transform={`translate(0 ${dy})`}>
      <rect className={T} x={196} y={44} width={8} height={84} />
      <path className={O} d="M200 232 L144 232 L144 220 L162 220 L184 166 L184 138 L200 138" />
      {cut(c, 'M226 232 L256 232 L256 220 L238 220 L216 166 L216 138 L209 138 L209 172 L205 172 L205 180 L226 222 Z', true)}
      <rect className={s.soft} x={204} y={150} width={5} height={22} />
      <path className={O} d="M200 126 L176 126 L176 132 L191 132 L191 138 L200 138" />
      {cut(c, 'M204 126 L224 126 L224 132 L209 132 L209 150 L204 150 Z')}
      <path className={s.thin} d={`M204 172 V${stemTo}`} />
      <path className={O} d="M178 180 L164 152 L164 92 L171 92 L171 154 L183 169 Z" />
      <path className={O} d="M222 180 L236 152 L236 92 L229 92 L229 154 L217 169 Z" />
      <path className={O} d="M164 92 L164 84 L188 84 L188 80 L212 80 L212 84 L236 84 L236 92 L212 92 L212 98 L188 98 L188 92 Z" />
      <rect className={O} x={191} y={74} width={18} height={6} />
      <rect className={O} x={200 - hw} y={61} width={2 * hw} height={8} rx={4} />
      <rect className={O} x={189} y={58} width={22} height={16} />
      <rect className={O} x={194} y={51} width={12} height={7} />
      <path className={O} d="M147 212 h9 v8 h-9 z M147 244 h9 v8 h-9 z M244 212 h9 v8 h-9 z M244 244 h9 v8 h-9 z" />
      {c.full && <path className={s.centre} d="M151.5 206 V258 M248.5 206 V258" />}
    </g>
  )
}

function Gate({ c }: Part) {
  const e = c.ends
  const xe = 100 + hub(e)
  return (
    <g>
      <path className={O} d={`M200 232 L144 232 L144 244 L162 244 L168 277 L${xe} 277 L${xe} 343 L166 343 Q172 354 184 354 L200 354`} />
      <EndElev c={c} xF={100} rn={33} />
      {cut(c, `M226 232 L256 232 L256 244 L238 244 L232 277 L268 277 ${endSec(e, 268, 300, -1, 33, 24)} L218 286 L226 244 Z`)}
      {cut(c, `M200 354 L216 354 Q228 354 234 343 L268 343 ${endSec(e, 268, 300, 1, 33, 24)} L218 334 L216 345 L200 345`)}
      {cut(c, 'M200 264 L210 264 L210 272 L207 340 L200 340', true)}
      <path className={s.solid} d="M210.5 280 L219 280 L219 290 L210 290 Z M208.5 330 L219 330 L219 340 L208 340 Z" />
      <TopWorks c={c} dy={0} stemTo={264} hw={62} />
      {c.full && (
        <g>
          <path className={s.centre} d="M70 310 H330 M200 30 V372" />
          {ticks(c, 33)}
          <path className={s.dim} d="M100 376 V404 M300 376 V404 M138 57 V18 M262 57 V18 M208 44 H346 M304 310 H346" />
          <Dim x1={100} y1={400} x2={300} y2={400} t="L" />
          <Dim x1={138} y1={22} x2={262} y2={22} t="W" />
          <Dim x1={342} y1={44} x2={342} y2={310} t="H" />
          <Balloons
            list={[
              [8, 48, 50, 146, 65],
              [7, 48, 86, 193, 77],
              [4, 48, 122, 199, 112],
              [2, 48, 196, 180, 200],
              [1, 48, 262, 174, 262],
              [6, 306, 128, 207, 160],
              [3, 306, 190, 204, 300],
              [5, 306, 220, 215, 285],
            ]}
          />
        </g>
      )}
    </g>
  )
}

/** Globular body with the S-shaped partition; body/cover joint at y = 242. Shared by globe and lift check. */
function GlobeBody({ c }: Part) {
  const e = c.ends
  const xe = 100 + hub(e)
  return (
    <g>
      <path className={O} d={`M200 242 L144 242 L144 254 L168 254 Q152 262 148 279 L${xe} 279 L${xe} 341 L148 341 Q158 364 200 364`} />
      <EndElev c={c} xF={100} rn={31} />
      {cut(c, `M226 242 L256 242 L256 254 L232 254 Q248 262 252 279 L268 279 ${endSec(e, 268, 300, -1, 31, 22)} L244 288 Q240 266 226 258 Z`)}
      {cut(c, `M200 364 Q242 364 252 341 L268 341 ${endSec(e, 268, 300, 1, 31, 22)} L248 332 L226 302 L214 302 L214 310 L236 340 Q232 355 200 355`)}
      <rect className={s.solid} x={213} y={296} width={12} height={6} />
    </g>
  )
}

function Globe({ c }: Part) {
  return (
    <g>
      <GlobeBody c={c} />
      {cut(c, 'M200 276 L210 276 L210 284 L222 284 L222 296 L200 296', true)}
      <TopWorks c={c} dy={10} stemTo={266} hw={56} />
      {c.full && (
        <g>
          <path className={s.centre} d="M70 310 H330 M200 40 V380" />
          {ticks(c, 31)}
          <path className={s.dim} d="M100 374 V404 M300 374 V404 M144 67 V28 M256 67 V28 M208 54 H346 M304 310 H346" />
          <Dim x1={100} y1={400} x2={300} y2={400} t="L" />
          <Dim x1={144} y1={32} x2={256} y2={32} t="W" />
          <Dim x1={342} y1={54} x2={342} y2={310} t="H" />
          <Balloons
            list={[
              [8, 48, 68, 152, 75],
              [7, 48, 102, 193, 87],
              [4, 48, 136, 199, 122],
              [2, 48, 206, 180, 210],
              [1, 48, 278, 164, 270],
              [6, 306, 138, 207, 170],
              [3, 306, 188, 212, 290],
              [5, 306, 224, 220, 299],
            ]}
          />
        </g>
      )}
    </g>
  )
}

function LiftCheck({ c }: Part) {
  return (
    <g>
      <GlobeBody c={c} />
      <path className={O} d="M200 206 L180 206 L180 228 L144 228 L144 242 L200 242" />
      {cut(c, 'M200 206 L220 206 L220 228 L256 228 L256 242 L218 242 L218 268 L212 268 L212 216 L200 216', true)}
      {cut(c, 'M200 224 L212 224 L212 290 L222 290 L222 296 L200 296')}
      <rect className={s.soft} x={226} y={240.5} width={30} height={3} />
      <path className={O} d="M147 220 h9 v8 h-9 z M147 254 h9 v8 h-9 z M244 220 h9 v8 h-9 z M244 254 h9 v8 h-9 z" />
      {c.full && (
        <g>
          <path className={s.centre} d="M70 310 H330 M200 190 V380 M151.5 214 V268 M248.5 214 V268" />
          {ticks(c, 31)}
          <path className={s.dim} d="M100 374 V404 M300 374 V404 M224 206 H346 M304 310 H346" />
          <Dim x1={100} y1={400} x2={300} y2={400} t="L" />
          <Dim x1={342} y1={206} x2={342} y2={310} t="H" />
          <Balloons
            list={[
              [2, 56, 186, 188, 214],
              [6, 56, 214, 150, 224],
              [1, 56, 266, 164, 270],
              [3, 312, 176, 206, 280],
              [4, 312, 204, 219, 299],
              [5, 312, 232, 250, 242],
            ]}
          />
        </g>
      )}
    </g>
  )
}

function SwingCheck({ c }: Part) {
  const e = c.ends
  return (
    <g>
      {cut(c, `M172 232 L142 232 L142 244 L160 244 L154 277 L132 277 ${endSec(e, 132, 100, -1, 33, 24)} L166 286 L170 250 Z`)}
      {cut(c, `M228 232 L258 232 L258 244 L240 244 L256 277 L268 277 ${endSec(e, 268, 300, -1, 33, 24)} L246 286 L232 250 Z`)}
      {cut(c, `M200 352 Q172 352 164 343 L132 343 ${endSec(e, 132, 100, 1, 33, 24)} L200 334`)}
      {cut(c, `M200 352 Q228 352 236 343 L268 343 ${endSec(e, 268, 300, 1, 33, 24)} L200 334`)}
      {cut(c, 'M142 218 H258 V232 H142 Z', true)}
      <path className={s.soft} d="M142 230.5 h30 v3 h-30 z M228 230.5 h30 v3 h-30 z" />
      <path className={O} d="M148 210 h10 v8 h-10 z M242 210 h10 v8 h-10 z" />
      {c.full && (
        <g transform="rotate(-58 184 254)">
          <path className={s.hidden} d="M174 281 H181 V339 H174 Z M181 262 H187 V302 H181 Z" />
        </g>
      )}
      <g transform="rotate(4 184 254)">
        <path className={s.solid} d="M168 282 h6 v9 h-6 z M168 329 h6 v9 h-6 z" />
        <path className={O} d="M181 258 H187 V302 H181 Z" />
        {cut(c, 'M174 281 H181 V339 H174 Z', true)}
        <rect className={O} x={181} y={302} width={9} height={16} />
      </g>
      <circle className={O} cx={184} cy={254} r={7} />
      <circle className={s.solid} cx={184} cy={254} r={3} />
      {c.full && (
        <g>
          <path className={s.centre} d="M70 310 H330 M200 200 V366 M153 204 V250 M247 204 V250" />
          {ticks(c, 33, true)}
          <path className={s.dim} d="M100 376 V404 M300 376 V404 M262 210 H346 M304 310 H346" />
          <Dim x1={100} y1={400} x2={300} y2={400} t="L" />
          <Dim x1={342} y1={210} x2={342} y2={310} t="H" />
          <Balloons
            list={[
              [8, 60, 204, 150, 214],
              [7, 60, 232, 146, 232],
              [1, 60, 262, 161, 262],
              [4, 170, 186, 183, 280],
              [5, 202, 186, 185, 253],
              [2, 236, 186, 236, 224],
              [6, 150, 382, 166, 333],
              [3, 182, 382, 173, 322],
            ]}
          />
        </g>
      )}
    </g>
  )
}

function Ball({ c }: Part) {
  const e = c.ends
  const xe = 100 + hub(e)
  return (
    <g>
      <rect className={T} x={195} y={190} width={10} height={38} />
      <path className={O} d={`M200 236 L186 236 L186 264 L164 264 Q156 264 156 276 L${xe} 276 L${xe} 344 L156 344 Q156 356 164 356 L200 356`} />
      <EndElev c={c} xF={100} rn={34} />
      {cut(c, 'M205 271 L205 254 L209 254 L209 236 L214 236 L214 264 L228 264 L228 252 L236 252 L236 280 L226 280 L222 271 Z')}
      {cut(c, 'M200 356 L228 356 L228 368 L236 368 L236 340 L226 340 L222 349 L200 349')}
      {cut(c, `M236 252 L244 252 L244 276 L262 276 ${endSec(e, 262, 300, -1, 34, 24)} L230 286 L230 280 L236 280 Z`, true)}
      {cut(c, `M236 368 L244 368 L244 344 L262 344 ${endSec(e, 262, 300, 1, 34, 24)} L230 334 L230 340 L236 340 Z`, true)}
      {cut(c, 'M200 276 A34 34 0 0 1 224.1 286 L200 286')}
      {cut(c, 'M200 344 A34 34 0 0 0 224.1 334 L200 334')}
      <path className={s.soft} d="M224 280 L230 280 L230 289 L226.5 289 Z M224 340 L230 340 L230 331 L226.5 331 Z" />
      <rect className={s.soft} x={205} y={238} width={4} height={16} />
      <path className={O} d="M200 228 L184 228 L184 236 L200 236" />
      {cut(c, 'M205 228 L216 228 L216 236 L209 236 L209 240 L205 240 Z', true)}
      <path className={O} d="M244 254 h6 v8 h-6 z M244 358 h6 v8 h-6 z" />
      <rect className={O} x={186} y={214} width={34} height={4} />
      <rect className={O} x={210} y={201} width={66} height={6} />
      <rect className={O} x={272} y={198} width={58} height={12} rx={6} />
      <rect className={O} x={190} y={198} width={20} height={16} />
      <rect className={O} x={194} y={190} width={12} height={8} />
      {c.full && (
        <g>
          <path className={s.centre} d="M70 310 H344 M200 178 V370 M222 258 H256 M222 362 H256" />
          {ticks(c, 34)}
          <path className={s.dim} d="M100 376 V404 M300 376 V404 M200 174 V164 M330 196 V164 M210 190 H360 M304 310 H360" />
          <Dim x1={100} y1={400} x2={300} y2={400} t="L" />
          <Dim x1={200} y1={168} x2={330} y2={168} t="W" />
          <Dim x1={356} y1={190} x2={356} y2={310} t="H" />
          <Balloons
            list={[
              [4, 56, 212, 198, 223],
              [7, 56, 240, 188, 232],
              [1, 148, 384, 172, 350],
              [3, 216, 384, 210, 341],
              [5, 241, 384, 228, 337],
              [2, 266, 384, 254, 339],
              [6, 268, 232, 207, 246],
              [8, 316, 232, 304, 210],
            ]}
          />
        </g>
      )}
    </g>
  )
}

function Butterfly({ c }: Part) {
  return (
    <g>
      <path className={s.phantom} d="M159 240 H177 V380 H159 Z M223 240 H241 V380 H223 Z M159 264 H118 M159 356 H118 M241 264 H282 M241 356 H282" />
      <rect className={T} x={195} y={144} width={10} height={30} />
      <path className={O} d="M200 174 L174 174 L174 184 L187 184 L187 248 L177 248 L177 372 L187 372 L187 384 L200 384" />
      {cut(c, 'M205 174 L226 174 L226 184 L213 184 L213 248 L223 248 L223 260 L205 260 Z')}
      {cut(c, 'M205 360 L223 360 L223 372 L213 372 L213 384 L205 384 Z')}
      <path className={s.soft} d="M205 260 h19 v4 h-19 z M205 356 h19 v4 h-19 z" />
      <rect className={s.solid} x={205} y={190} width={3} height={26} />
      <circle className={O} cx={207.4} cy={228} r={2.4} />
      {cut(c, 'M200 266 Q210 310 200 354', true)}
      <rect className={O} x={170} y={168} width={62} height={6} />
      <path className={O} d="M210 152 L326 146 Q334 146 334 152 Q334 158 326 158 L210 164 Z" />
      <path className={T} d="M240 164 L292 161 L292 165 L242 170 Z" />
      <rect className={O} x={190} y={150} width={20} height={18} />
      <rect className={O} x={194} y={140} width={12} height={10} />
      {c.full && (
        <g>
          <path className={s.centre} d="M100 310 H330 M200 126 V398" />
          <path className={s.dim} d="M177 386 V416 M223 386 V416 M200 122 V108 M334 142 V108 M210 140 H364 M334 310 H364" />
          <Dim x1={177} y1={412} x2={223} y2={412} t="L" below />
          <Dim x1={200} y1={112} x2={334} y2={112} t="W" />
          <Dim x1={360} y1={140} x2={360} y2={310} t="H" />
          <Balloons
            list={[
              [1, 70, 196, 192, 198],
              [3, 70, 224, 202.5, 224],
              [7, 304, 180, 300, 158],
              [5, 304, 206, 206.5, 202],
              [6, 304, 232, 207.4, 228],
              [4, 304, 262, 216, 262],
              [2, 304, 290, 203, 296],
            ]}
          />
        </g>
      )}
    </g>
  )
}

/** Point in the strainer branch frame: u along the 45 degree branch axis from (176, 310), v across it. */
function P(u: number, v: number): string {
  return `${(176 + 0.7071 * (u - v)).toFixed(1)} ${(310 + 0.7071 * (u + v)).toFixed(1)}`
}

function Strainer({ c }: Part) {
  const e = c.ends
  return (
    <g>
      {cut(c, `M200 279 L132 279 ${endSec(e, 132, 100, -1, 31, 22)} L200 288`)}
      {cut(c, `M200 279 L268 279 ${endSec(e, 268, 300, -1, 31, 22)} L200 288`)}
      {cut(c, `M132 341 ${endSec(e, 132, 100, 1, 31, 22)} L169.7 332 L${P(92, 20)} L${P(92, 36)} L${P(84, 36)} L${P(84, 28)} L167.4 341 Z`)}
      {cut(c, `M268 341 ${endSec(e, 268, 300, 1, 31, 22)} L226.3 332 L${P(92, -20)} L${P(92, -36)} L${P(84, -36)} L${P(84, -28)} L246.6 341 Z`)}
      {cut(c, `M${P(92, -36)} L${P(100, -36)} L${P(100, 36)} L${P(92, 36)} Z`, true)}
      <path
        className={s.soft}
        d={`M${P(90.5, 20)} L${P(93.5, 20)} L${P(93.5, 36)} L${P(90.5, 36)} Z M${P(90.5, -20)} L${P(93.5, -20)} L${P(93.5, -36)} L${P(90.5, -36)} Z`}
      />
      <path
        className={O}
        d={`M${P(100, -6)} L${P(108, -6)} L${P(108, 6)} L${P(100, 6)} Z M${P(100, 26)} L${P(105, 26)} L${P(105, 34)} L${P(100, 34)} Z M${P(100, -26)} L${P(105, -26)} L${P(105, -34)} L${P(100, -34)} Z`}
      />
      <path className={s.thin} d={`M${P(6, 17)} L${P(92, 17)} M${P(6, -17)} L${P(92, -17)}`} />
      <path className={s.perf} d={`M${P(9, 14)} L${P(92, 14)} M${P(9, -14)} L${P(92, -14)}`} />
      <path
        className={s.solid}
        d={`M${P(3, 13)} L${P(8, 13)} L${P(8, 19)} L${P(3, 19)} Z M${P(3, -13)} L${P(8, -13)} L${P(8, -19)} L${P(3, -19)} Z`}
      />
      {c.full && (
        <g>
          <path className={s.centre} d={`M70 310 H330 M${P(-22, 0)} L${P(124, 0)}`} />
          {ticks(c, 31, true)}
          <path className={s.dim} d="M100 247 V218 M300 247 V218 M226 406 H346 M304 310 H346" />
          <Dim x1={100} y1={222} x2={300} y2={222} t="L" />
          <Dim x1={342} y1={310} x2={342} y2={406} t="H" />
          <Balloons
            list={[
              [1, 136, 374, 150, 337],
              [3, 156, 398, 199, 358],
              [4, 176, 422, 221, 395],
              [6, 204, 428, 227, 404],
              [2, 300, 388, 260, 363],
              [5, 282, 426, 251, 385],
            ]}
          />
        </g>
      )}
    </g>
  )
}

/** Each kind is framed to its own extent so short valves do not sit in a tall empty sheet. */
const VB_FULL: Record<DrawingKind, string> = {
  gate: '0 0 400 440',
  globe: '0 0 400 440',
  'swing-check': '30 164 350 262',
  'lift-check': '30 158 350 262',
  ball: '30 146 360 264',
  butterfly: '40 84 360 356',
  strainer: '70 190 310 256',
}
const VB_THUMB: Record<DrawingKind, string> = {
  gate: '14 36 372 372',
  globe: '14 36 372 372',
  'swing-check': '85 190 230 230',
  'lift-check': '85 195 230 230',
  ball: '88 170 260 260',
  butterfly: '95 122 290 290',
  strainer: '85 222 230 230',
}

export function ValveDrawing({ kind, ends, variant = 'full', label, className }: ValveDrawingProps) {
  const full = variant !== 'thumb'
  const id = `${kind}-${ends}-${variant}`
  const c: Ctx = { full, a: `vh-a-${id}`, b: `vh-b-${id}`, ends }
  const cls = [s.drawing, full ? '' : s.thumb, className ?? ''].filter(Boolean).join(' ')
  const vb = (full ? VB_FULL : VB_THUMB)[kind]
  const [, , vbW, vbH] = vb.split(' ').map(Number)
  return (
    <svg
      className={cls}
      viewBox={vb}
      style={full ? ({ aspectRatio: `${vbW} / ${vbH}`, '--k': vbW / 400 } as CSSProperties) : undefined}
      preserveAspectRatio="xMidYMid meet"
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      focusable="false"
    >
      {full && (
        <defs>
          <pattern id={c.a} width={5} height={5} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect className={s.paper} width={5} height={5} />
            <line className={s.hatch} x1={2.5} y1={0} x2={2.5} y2={5} />
          </pattern>
          <pattern id={c.b} width={5} height={5} patternUnits="userSpaceOnUse" patternTransform="rotate(-45)">
            <rect className={s.paper} width={5} height={5} />
            <line className={s.hatch} x1={2.5} y1={0} x2={2.5} y2={5} />
          </pattern>
        </defs>
      )}
      {kind === 'gate' && <Gate c={c} />}
      {kind === 'globe' && <Globe c={c} />}
      {kind === 'swing-check' && <SwingCheck c={c} />}
      {kind === 'lift-check' && <LiftCheck c={c} />}
      {kind === 'ball' && <Ball c={c} />}
      {kind === 'butterfly' && <Butterfly c={c} />}
      {kind === 'strainer' && <Strainer c={c} />}
    </svg>
  )
}
