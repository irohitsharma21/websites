import { Picture } from '@rohit/kit/picture'
import { img, looks } from '../../content/photos'
import type { RoomId } from '../../content/stay'
import s from './RoomLight.module.css'

/** One room, one frame, two lights: the light before its hour underneath, its hour on top.
 *  `scroll` turns it as the picture crosses the screen; `load` turns it once, when the page opens. */
export default function RoomLight({ id, turn, sizes, priority }: { id: RoomId; turn: 'scroll' | 'load'; sizes: string; priority?: boolean }) {
  const l = looks[id]
  return (
    <div className={`${s.light} ${turn === 'load' ? s.load : s.scroll}`} style={{ ['--tall' as string]: l.tall, ['--wide' as string]: l.wide }}>
      <div className={s.push}>
        <Picture img={img[`${l.main.key}-before`]} alt="" sizes={sizes} priority={priority} className={s.frame} imgClassName={s.img} />
        <Picture img={img[l.main.key]} alt={l.main.alt} sizes={sizes} priority={priority} className={`${s.frame} ${s.hour}`} imgClassName={s.img} placeholder="none" />
      </div>
    </div>
  )
}
