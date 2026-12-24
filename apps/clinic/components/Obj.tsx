// The made objects (blender/objects.py): cut-outs with their own soft shadow, so they stand on any colour.
import { Picture, type ImgEntry } from '@rohit/kit/picture'
import images from '@/content/images.json'

const ALL = images as unknown as Record<string, ImgEntry>
export function Obj({ id, sizes, className, imgClassName, priority }: { id: string; sizes: string; className?: string; imgClassName?: string; priority?: boolean }) {
  return <Picture img={ALL[`obj/${id}`]} alt="" sizes={sizes} className={className} imgClassName={imgClassName} priority={priority} placeholder="none" />
}
