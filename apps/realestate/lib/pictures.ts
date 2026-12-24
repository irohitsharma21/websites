import imagesJson from '@/content/images.json'
import type { ImgEntry } from '@rohit/kit/picture'

/** Renders of the fictional tower, made from content/geometry.json. See ASSETS.md. */
export const pictures = imagesJson as unknown as Record<'living' | 'deck' | 'sky' | 'lobby' | 'pool' | 'city' | 'tower-below' | 'model', ImgEntry>
