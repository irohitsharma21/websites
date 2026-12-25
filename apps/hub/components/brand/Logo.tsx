// The Revoraa logo. The mark is an R standing on a street at dusk: its leg is a beam of lamp light that runs off
// the corner of the tile. The word is set in the display face with its last letter lit.
import { useId } from 'react'
import s from './logo.module.css'

/** The mark alone. Decorative by default; pass a title where it stands without the word. */
export function LogoMark({ className, title }: { className?: string; title?: string }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '')
  return (
    <svg className={className} viewBox="0 0 64 64" role={title ? 'img' : undefined} aria-label={title} aria-hidden={title ? undefined : true} focusable="false">
      <defs>
        <clipPath id={`${id}t`}>
          <rect width="64" height="64" rx="14" />
        </clipPath>
        <linearGradient id={`${id}n`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#16263F" />
          <stop offset="1" stopColor="#0A1220" />
        </linearGradient>
        <linearGradient id={`${id}b`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFC95C" />
          <stop offset="1" stopColor="#F08A4B" />
        </linearGradient>
      </defs>
      <g clipPath={`url(#${id}t)`}>
        <rect width="64" height="64" fill={`url(#${id}n)`} />
        <path fill="#F6F1E6" fillRule="evenodd" d="M16 13H34.5A11.75 11.75 0 0 1 34.5 36.5H25V51H16ZM25 21.5V28.5H34A3.5 3.5 0 0 0 34 21.5Z" />
        <path fill={`url(#${id}b)`} d="M27.5 36.5H36.5L66 66H50Z" />
      </g>
      <rect x="0.5" y="0.5" width="63" height="63" rx="13.5" fill="none" stroke="rgba(246,241,230,0.16)" />
    </svg>
  )
}

/** Mark and word together: the site's signature in headers and footers. */
export function Logo({ className, size }: { className?: string; size?: 'md' | 'lg' }) {
  return (
    <span className={`${s.logo}${className ? ` ${className}` : ''}`} data-size={size ?? 'md'}>
      <LogoMark className={s.mark} />
      <span className={s.word}>
        Revora<span className={s.lit}>a</span>
      </span>
    </span>
  )
}
