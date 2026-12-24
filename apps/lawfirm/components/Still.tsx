// The made pictures (blender/desk.py): cut-outs that keep their own shadow, so they lie on any of the site's colours.
import { Picture, type ImgEntry } from '@rohit/kit/picture'
import images from '@/content/images.json'

const ALL = images as unknown as Record<string, ImgEntry>
export function Still({ id, sizes, className = '', imgClassName, priority }: { id: string; sizes: string; className?: string; imgClassName?: string; priority?: boolean }) {
  return <Picture img={ALL[`still/${id}`]} alt="" sizes={sizes} className={`${className} noprint`} imgClassName={imgClassName} priority={priority} placeholder="none" />
}
