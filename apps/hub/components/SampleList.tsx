// The samples, as the home page and /websites/ import them. The wall itself lives in ./wall/.
import { Wall } from './wall/Wall'

export function SampleList({ compact = false, id, wide = false }: { compact?: boolean; id?: string; wide?: boolean }) {
  return <Wall compact={compact} id={id} wide={wide} />
}
