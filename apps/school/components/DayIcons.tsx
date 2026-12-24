// Six small drawings for the school day, in one hand: 2.4 px navy line, flat fills from the palette.
import type { ReactNode } from 'react'

const line = { stroke: '#14235a', strokeWidth: 2.4, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }

function Frame({ children }: { children: ReactNode }) {
  return (
    <svg viewBox="0 0 56 56" width="56" height="56" aria-hidden="true" focusable="false">
      {children}
    </svg>
  )
}

export const dayIcons: Record<string, ReactNode> = {
  bell: (
    <Frame>
      <path d="M28 7v5" {...line} fill="none" />
      <path d="M14 38c3-3 4-7 4-13 0-7 4-12 10-12s10 5 10 12c0 6 1 10 4 13z" fill="#ffc83d" {...line} />
      <path d="M24 43a4 4 0 0 0 8 0" fill="none" {...line} />
      <path d="M45 16c2 3 3 6 3 9M11 16c-2 3-3 6-3 9" fill="none" {...line} strokeWidth={2} />
    </Frame>
  ),
  book: (
    <Frame>
      <path d="M28 16c-5-4-12-5-19-4v29c7-1 14 0 19 4z" fill="#fff" {...line} />
      <path d="M28 16c5-4 12-5 19-4v29c-7-1-14 0-19 4z" fill="#bfe3ff" {...line} />
      <path d="M15 20c3 0 6 .5 8 1.500M15 27c3 0 6 .5 8 1.500M33 21.500c2-1 5-1.500 8-1.500" fill="none" {...line} strokeWidth={2} />
    </Frame>
  ),
  tiffin: (
    <Frame>
      <path d="M18 14c0-5 4-8 10-8s10 3 10 8" fill="none" {...line} />
      <rect x="13" y="14" width="30" height="11" rx="3" fill="#d7263d" {...line} />
      <rect x="13" y="25" width="30" height="11" rx="3" fill="#fff" {...line} />
      <rect x="13" y="36" width="30" height="11" rx="3" fill="#bfe3ff" {...line} />
    </Frame>
  ),
  ball: (
    <Frame>
      <circle cx="28" cy="29" r="18" fill="#fff" {...line} />
      <path d="M28 20l8 6-3 9H23l-3-9z" fill="#14235a" {...line} />
      <path d="M28 20v-9M36 26l9-3M33 35l5 8M23 35l-5 8M20 26l-9-3" fill="none" {...line} strokeWidth={2} />
    </Frame>
  ),
  bus: (
    <Frame>
      <rect x="6" y="13" width="44" height="27" rx="6" fill="#ffc83d" {...line} />
      <path d="M6 28h44" {...line} fill="none" />
      <rect x="11" y="18" width="9" height="7" rx="1.500" fill="#fff" {...line} strokeWidth={2} />
      <rect x="23.500" y="18" width="9" height="7" rx="1.500" fill="#fff" {...line} strokeWidth={2} />
      <rect x="36" y="18" width="9" height="7" rx="1.500" fill="#fff" {...line} strokeWidth={2} />
      <circle cx="17" cy="41" r="5" fill="#fff" {...line} />
      <circle cx="39" cy="41" r="5" fill="#fff" {...line} />
    </Frame>
  ),
  lamp: (
    <Frame>
      <path d="M16 47h24" {...line} fill="none" />
      <path d="M28 47V33l-9-13" {...line} fill="none" />
      <path d="M11 22l13-12 8 9z" fill="#d7263d" {...line} />
      <path d="M27 25l-3 8M33 22l6 6M30 24l1 9" fill="none" stroke="#ffc83d" strokeWidth="2.400" strokeLinecap="round" />
    </Frame>
  ),
}
