'use client'
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { STEPS } from '@/content/functions'
import y from './courtyard.module.css'

const v = (o: Record<string, string | number>) => o as CSSProperties

// ---- the picture: one courtyard that is dressed in four goes, in 800 × 850 drawing units (y from 150 to 1000) ----
const ARCHES = [-330, -230, -130, -30, 70, 170, 270, 370, 470, 570, 670, 770, 870, 970, 1070]
const arch = (x: number, top: number, w: number, base: number) => {
  const h = w * 0.62
  return `M${x} ${base}V${top + h}Q${x + w * 0.02} ${top + h * 0.62} ${x + w * 0.2} ${top + h * 0.52}Q${x + w * 0.28} ${top + h * 0.2} ${x + w * 0.5} ${top}Q${x + w * 0.72} ${top + h * 0.2} ${x + w * 0.8} ${top + h * 0.52}Q${x + w * 0.98} ${top + h * 0.62} ${x + w} ${top + h}V${base}Z`
}
const ROOF = 'M150 452C250 436 352 392 400 282C448 392 550 436 650 452Z'
const PANELS = [
  'M150 452C250 436 352 392 400 282C350 402 292 444 250 452Z',
  'M350 452C366 414 392 362 400 282C408 362 434 414 450 452Z',
  'M550 452C508 444 450 402 400 282C448 392 550 436 650 452Z',
]
const SCALLOPS = Array.from({ length: 10 }, (_, i) => 150 + i * 50)
// x, length of each marigold string on the front of the mandap
const STRINGS = [236, 276, 316, 358, 400, 442, 484, 524, 564].map((x, i) => [x, 52 + Math.abs(4 - i) ** 2 * 10] as const)
// back row then front row; the last chair of all stands by itself on the carpet's edge
const CHAIRS: [number, number, number][] = [
  [118, 846, 0.8], [196, 846, 0.8], [274, 846, 0.8], [526, 846, 0.8], [604, 846, 0.8], [682, 846, 0.8],
  [40, 974, 1.12], [146, 974, 1.12], [252, 974, 1.12], [760, 974, 1.12], [654, 974, 1.12],
]
const BULBS = [
  'M-420 330Q-190 420 40 318Q220 420 400 290Q580 420 760 318Q990 420 1220 330',
  'M-420 250Q-160 370 120 236Q400 352 680 236Q960 370 1220 250',
]
const DIYAS = [196, 264, 332, 468, 536, 604]

function Chair({ x, base, s, i, last }: { x: number; base: number; s: number; i: number; last?: boolean }) {
  return (
    <g transform={`translate(${x} ${base}) scale(${s})`}>
      <g className={`${y.chair} ${last ? y.last : ''}`} style={v({ '--i': i })}>
        <ellipse cx="4" cy="1" rx="38" ry="8" fill="#2A0716" fillOpacity=".34" />
        <g fill="none" stroke={last ? '#FFD65C' : '#E9B544'} strokeLinecap="round" strokeWidth="5.5">
          <path d="M-27 0L-24 -104M27 0L24 -104M-24 -104Q0 -118 24 -104M-24 -84H24M-26 -20H26" />
          <path d="M-12 -84V-50M0 -84V-50M12 -84V-50" strokeWidth="4" />
        </g>
        <path d="M-30 -52Q0 -64 30 -52L27 -34Q0 -28 -27 -34Z" fill={last ? '#FF5C9A' : '#C2185B'} />
        {last && [y.beads, y.beads2].map((cls) => <path key={cls} d="M-25 -104Q0 -50 25 -104" className={cls} style={v({ '--w': 19 })} />)}
      </g>
    </g>
  )
}

function Picture() {
  return (
    <svg className={y.svg} viewBox="0 150 800 850" preserveAspectRatio="xMidYMax meet" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="cy-day" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFF0B0" />
          <stop offset="1" stopColor="#FFD149" />
        </linearGradient>
        <linearGradient id="cy-night" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#35051F" />
          <stop offset="1" stopColor="#A3245F" />
        </linearGradient>
        <radialGradient id="cy-glow">
          <stop offset="0" stopColor="#FFE08A" stopOpacity=".85" />
          <stop offset=".4" stopColor="#FFB84D" stopOpacity=".36" />
          <stop offset="1" stopColor="#FFB84D" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect x="-1200" y="-600" width="3200" height="1360" fill="url(#cy-day)" />
      <circle className={y.sun} cx="640" cy="300" r="64" fill="#FF8A1F" />
      <rect className={y.night} x="-1200" y="-600" width="3200" height="1360" fill="url(#cy-night)" />
      <circle className={y.moon} cx="690" cy="392" r="24" fill="#FFF1D0" />

      {/* the haveli round the courtyard */}
      <g>
        <path d="M-1200 760V520H-60V470H120V520H680V470H860V520H2000V760Z" fill="#E88468" />
        {[30, 770].map((x) => (
          <g key={x} fill="#E88468">
            <path d={`M${x - 58} 474V426H${x + 58}V474ZM${x - 74} 428H${x + 74}L${x + 60} 412H${x - 60}ZM${x - 52} 412C${x - 56} 366 ${x - 18} 354 ${x} 326C${x + 18} 354 ${x + 56} 366 ${x + 52} 412Z`} />
          </g>
        ))}
        <path d="M-1200 520H-60M120 520H680M860 520H2000" stroke="#FFE3C4" strokeWidth="7" strokeDasharray="16 9" />
        {ARCHES.map((x) => (
          <path key={x} d={arch(x + 14, 566, 72, 760)} fill="#C0553F" />
        ))}
        <path d="M-1200 548H2000" stroke="#FFE3C4" strokeWidth="3" />
      </g>
      <rect className={y.shade} x="-1200" y="320" width="3200" height="440" fill="#4A0828" />
      <g className={y.windows} fill="#FFC95C">
        {ARCHES.map((x) => (
          <path key={x} d={arch(x + 24, 584, 52, 760)} />
        ))}
      </g>

      {/* the floor */}
      <rect x="-1200" y="748" width="3200" height="900" fill="#F6B25E" />
      <g stroke="#D98A3A" strokeWidth="2.5" opacity=".55">
        <path d="M-1200 790H2000M-1200 850H2000M-1200 930H2000" />
        <path d="M400 748L400 1000M330 748L190 1000M260 748L-20 1000M190 748L-230 1000M120 748L-440 1000M470 748L610 1000M540 748L820 1000M610 748L1030 1000M680 748L1240 1000" />
      </g>
      <rect className={y.shade2} x="-1200" y="748" width="3200" height="900" fill="#5A0A31" />
      <ellipse className={y.glow} cx="400" cy="720" rx="560" ry="250" fill="url(#cy-glow)" />

      {/* first: chalk on the floor, and the telephone */}
      <g className={y.chalk} fill="none" stroke="#FFFFFF" strokeWidth="6" strokeLinecap="round" strokeDasharray="15 13">
        <path d="M150 760H650L700 800H100Z" />
        <path d={ROOF} />
        <path d="M184 456V756M616 456V756M272 456V740M528 456V740" />
      </g>

      {/* then: posts, platform, cloth */}
      <g className={y.carpet}>
        <path d="M342 760H458L560 1010H240Z" fill="#B5124E" />
        <path d="M352 760L262 1010M448 760L538 1010" stroke="#FFD65C" strokeWidth="5" />
      </g>
      <g className={y.base}>
        <path d="M120 742H680V770H120Z" fill="#8E0C3C" />
        <path d="M146 716H654V744H146Z" fill="#C2185B" />
        <path d="M146 724H654" stroke="#FFD65C" strokeWidth="5" strokeDasharray=".1 13" strokeLinecap="round" />
      </g>
      <g className={y.backcloth}>
        <path d="M278 448H522V716H278Z" fill="#FF8A1F" />
        <path d={arch(306, 478, 188, 716)} fill="#FFD149" />
        <path d={arch(334, 520, 132, 716)} fill="#B5124E" />
      </g>
      {[272, 528, 184, 616].map((x, i) => (
        <g key={x} className={y.post} style={v({ '--i': i })}>
          <rect x={x - (i < 2 ? 6 : 9)} y="440" width={i < 2 ? 12 : 18} height={i < 2 ? 278 : 300} fill="#FFF1D8" />
          <path d={`M${x} 452V${i < 2 ? 712 : 734}`} stroke="#C2185B" strokeWidth={i < 2 ? 12 : 18} strokeDasharray="8 34" />
        </g>
      ))}
      <g className={y.seats}>
        {[348, 452].map((x) => (
          <g key={x}>
            <path d={`M${x - 34} 716V664Q${x} 620 ${x + 34} 664V716Z`} fill="#E9B544" />
            <path d={`M${x - 23} 694V668Q${x} 640 ${x + 23} 668V694Z`} fill="#8E0C3C" />
            <rect x={x - 38} y="690" width="76" height="18" rx="7" fill="#FF5C9A" />
          </g>
        ))}
      </g>
      <g className={`${y.drape} ${y.dl}`}>
        <path d="M150 450H262C258 540 222 590 200 622C212 660 214 690 218 742H160C166 690 168 650 178 616C158 570 150 520 150 450Z" fill="#FFF1D8" />
        <path d="M176 452C184 540 188 580 190 616M214 452C214 530 202 580 194 616M182 636L176 740M196 636L202 740" fill="none" stroke="#E0A98A" strokeWidth="3" />
        <rect x="174" y="612" width="32" height="15" rx="6" fill="#C2185B" />
      </g>
      <g className={`${y.drape} ${y.dr}`}>
        <path d="M650 450H538C542 540 578 590 600 622C588 660 586 690 582 742H640C634 690 632 650 622 616C642 570 650 520 650 450Z" fill="#FFF1D8" />
        <path d="M624 452C616 540 612 580 610 616M586 452C586 530 598 580 606 616M618 636L624 740M604 636L598 740" fill="none" stroke="#E0A98A" strokeWidth="3" />
        <rect x="594" y="612" width="32" height="15" rx="6" fill="#C2185B" />
      </g>
      <g className={y.roof}>
        <path d={ROOF} fill="#C2185B" />
        {PANELS.map((d) => (
          <path key={d} d={d} fill="#FF8A1F" />
        ))}
        {SCALLOPS.map((x, i) => (
          <path key={x} d={`M${x} 448H${x + 50}V462A25 25 0 0 1 ${x} 462Z`} fill={i % 2 ? '#FFD149' : '#B5124E'} />
        ))}
        <path d="M146 450H654" stroke="#FFF1D8" strokeWidth="8" />
        <path d="M400 238C390 252 392 258 396 262C382 268 382 284 400 290C418 284 418 268 404 262C408 258 410 252 400 238Z" fill="#FFD65C" />
      </g>

      {/* then: flowers */}
      <g className={y.flowers}>
        {STRINGS.map(([x, len], i) => (
          <g key={x} className={y.string} style={v({ '--i': i })}>
            <path d={`M${x} 482V${Math.round(482 + len)}`} className={y.beads} style={v({ '--w': 24 })} />
            <path d={`M${x} 482V${Math.round(482 + len)}`} className={y.beads2} style={v({ '--w': 24 })} />
          </g>
        ))}
        {[184, 616].map((x, i) => (
          <g key={x} className={y.string} style={v({ '--i': 12 + i })}>
            {[y.beads, y.beads2].map((cls) => (
              <path key={cls} d={`M${x - 17} 652Q${x} 676 ${x + 17} 652M${x - 19} 700Q${x} 724 ${x + 19} 700`} className={cls} style={v({ '--w': 20 })} />
            ))}
          </g>
        ))}
        {[92, 708].map((x, i) => (
          <g key={x} className={y.urn} style={v({ '--i': i })}>
            <path d={`M${x - 36} 716H${x + 36}C${x + 34} 752 ${x + 18} 764 ${x + 16} 780H${x + 26}V790H${x - 26}V780H${x - 16}C${x - 18} 764 ${x - 34} 752 ${x - 36} 716Z`} fill="#C98A1B" />
            <path d={`M${x - 36} 722H${x + 36}`} stroke="#FFE9A6" strokeWidth="6" />
            {[[-26, 700, 0], [0, 706, 1], [26, 700, 0], [-14, 680, 1], [14, 680, 2], [0, 660, 0]].map(([dx, cy, k]) => (
              <g key={`${dx}${cy}`}>
                <circle cx={x + dx} cy={cy} r="19" fill={['#F28A0C', '#C2185B', '#FFF1D8'][k]} />
                <circle cx={x + dx} cy={cy} r="11" fill={['#FFB52E', '#E04A86', '#FFFFFF'][k]} />
                <circle cx={x + dx} cy={cy} r="5" fill={['#C25400', '#860D3E', '#E9B544'][k]} />
              </g>
            ))}
          </g>
        ))}
      </g>

      {/* last: lights, diyas, chairs */}
      <g className={y.wires} fill="none" stroke="#3B1206" strokeOpacity=".5" strokeWidth="2.5">
        {BULBS.map((d) => (
          <path key={d} d={d} />
        ))}
      </g>
      <g className={y.lights} fill="none" strokeLinecap="round">
        {BULBS.map((d, i) => (
          <g key={d} strokeDasharray=".1 40" strokeDashoffset={i * 20}>
            <path d={d} stroke="#FFC95C" strokeOpacity=".3" strokeWidth="34" />
            <path d={d} stroke={i ? '#FFC2D6' : '#FFE9A6'} strokeWidth="13" />
          </g>
        ))}
        {DIYAS.map((x) => (
          <g key={x}>
            <circle cx={x} cy="706" r="30" fill="url(#cy-glow)" />
            <path d={`M${x} 690C${x + 7} 702 ${x + 6} 710 ${x} 711C${x - 6} 710 ${x - 7} 702 ${x} 690Z`} fill="#FFD65C" />
            <path d={`M${x - 15} 710H${x + 15}Q${x} 726 ${x - 15} 710Z`} fill="#FFB52E" />
          </g>
        ))}
      </g>
      {CHAIRS.map(([x, b, s], i) => (
        <Chair key={i} x={x} base={b} s={s} i={i} />
      ))}
      <Chair x={552} base={980} s={1.24} i={13} last />

      {/* the telephone stands in front of everything */}
      <g transform="translate(400 900)">
        <g className={y.phone}>
          <ellipse cx="6" cy="68" rx="150" ry="20" fill="#7A3B06" fillOpacity=".34" />
          <path d="M-92 66C-96 20 -62 -4 -48 -34H48C62 -4 96 20 92 66Z" fill="#B5124E" />
          <path d="M-92 66H92V50Q0 60 -92 50Z" fill="#7E0C38" />
          <circle cy="22" r="37" fill="#FFF1D8" />
          <circle cy="22" r="26" fill="none" stroke="#B5124E" strokeWidth="11" strokeDasharray=".1 16.2" strokeLinecap="round" />
          <circle cy="22" r="11" fill="#FFD65C" />
          <path d="M-42 -34V-46H-28V-34M28 -34V-46H42V-34" fill="#7E0C38" stroke="#7E0C38" strokeWidth="6" />
          <g className={y.handset}>
            <path d="M-112 -42C-118 -94 -60 -102 0 -102C60 -102 118 -94 112 -42C110 -30 62 -32 60 -46C58 -64 40 -68 0 -68C-40 -68 -58 -64 -60 -46C-62 -32 -110 -30 -112 -42Z" fill="#D81E66" />
            <path d="M-92 -74C-72 -88 -40 -90 -6 -90" fill="none" stroke="#FF8DB6" strokeWidth="7" strokeLinecap="round" />
          </g>
          <g className={y.rings} fill="none" stroke="#B5124E" strokeWidth="8" strokeLinecap="round">
            <path d="M-138 -92Q-152 -74 -146 -50M-164 -106Q-184 -76 -174 -38" />
            <path d="M138 -92Q152 -74 146 -50M164 -106Q184 -76 174 -38" />
          </g>
        </g>
      </g>
    </svg>
  )
}

/** How we work: the text runs past while one courtyard is dressed, from the first call to the last chair. */
export function Courtyard() {
  const [step, setStep] = useState(STEPS.length - 1)
  const list = useRef<HTMLOListElement>(null)
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let raf = 0
    const read = () => {
      raf = 0
      const ol = list.current
      if (!ol) return
      const line = window.innerHeight * (window.innerWidth < 900 ? 0.8 : 0.6)
      let n = 0
      Array.from(ol.children).forEach((li, i) => {
        if (li.getBoundingClientRect().top < line) n = i
      })
      setStep(n)
    }
    const on = () => {
      if (!raf) raf = requestAnimationFrame(read)
    }
    read()
    window.addEventListener('scroll', on, { passive: true })
    window.addEventListener('resize', on)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', on)
      window.removeEventListener('resize', on)
    }
  }, [])
  return (
    <section className={y.how} id="how" aria-labelledby="how-h">
      <div className="trim" />
      <div className={y.grid}>
        <h2 id="how-h" className={y.title}>
          From the first call to the last chair.
        </h2>
        <div className={y.stage} data-step={step}>
          <Picture />
          <svg className={y.frame} viewBox="0 0 800 300" preserveAspectRatio="none" aria-hidden="true" focusable="false">
            <path d="M0 0H800V300H794A112 112 0 0 0 744 166A118 118 0 0 0 640 78A126 126 0 0 0 516 38Q440 34 400 8Q360 34 284 38A126 126 0 0 0 160 78A118 118 0 0 0 56 166A112 112 0 0 0 6 300H0Z" />
            <path className={y.edge} d="M6 300A112 112 0 0 1 56 166A118 118 0 0 1 160 78A126 126 0 0 1 284 38Q360 34 400 8Q440 34 516 38A126 126 0 0 1 640 78A118 118 0 0 1 744 166A112 112 0 0 1 794 300" />
          </svg>
        </div>
        <ol className={y.steps} ref={list}>
          {STEPS.map((s, i) => (
            <li key={s.when} data-on={i === step || undefined}>
              <h3>{s.when}</h3>
              <p>{s.what}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
