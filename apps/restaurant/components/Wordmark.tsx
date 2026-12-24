import { brand } from '@/content/site'
import s from './Chrome.module.css'

export function Wordmark({ large = false }: { large?: boolean }) {
  return (
    <span className={large ? s.markLarge : s.mark}>
      <span>{brand.name}</span>
      <span className={s.hindi} lang="hi">{brand.hindi}</span>
    </span>
  )
}
