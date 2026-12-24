import type { ReactNode } from 'react'
import type { L } from '@/content/data'

/**
 * Bilingual text. Both languages are in the HTML; CSS shows the one chosen on <html data-lang>.
 * This keeps the static export flash-free and gives each run its correct `lang`.
 */
export function T({ en, hi }: { en: ReactNode; hi: ReactNode }) {
  return (
    <>
      <span lang="en" data-l="en">
        {en}
      </span>
      <span lang="hi" data-l="hi">
        {hi}
      </span>
    </>
  )
}

export function TL({ t }: { t: L }) {
  return <T en={t.en} hi={t.hi} />
}
