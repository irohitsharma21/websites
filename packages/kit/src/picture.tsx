// Responsive <picture> for images produced by `node scripts/img.mjs <slug>`.
// Plumbing only: it sets no styles of its own beyond the blur placeholder.
import type { CSSProperties } from 'react'

export interface ImgEntry {
  /** Public path without width and extension, e.g. "/img/hero/tower" -> /img/hero/tower-1440.avif */
  src: string
  w: number
  h: number
  widths: number[]
  /** Tiny base64 WebP for a blurred placeholder. */
  blur: string
  /** Average colour, e.g. "#2b3a4c". */
  color: string
  alpha?: boolean
}

export interface PictureProps {
  img: ImgEntry
  alt: string
  /** Standard `sizes` attribute. Be accurate: it decides which file a phone downloads. */
  sizes: string
  /** True only for the image that is the largest thing on the first screen. */
  priority?: boolean
  className?: string
  imgClassName?: string
  style?: CSSProperties
  placeholder?: 'blur' | 'color' | 'none'
  draggable?: boolean
}

export function srcSet(img: ImgEntry, ext: 'avif' | 'webp'): string {
  return img.widths.map((w) => `${img.src}-${w}.${ext} ${w}w`).join(', ')
}

export function Picture({ img, alt, sizes, priority = false, className, imgClassName, style, placeholder = 'color', draggable }: PictureProps) {
  const fallbackW = img.widths.find((w) => w >= 1080) ?? img.widths[img.widths.length - 1]
  const bg: CSSProperties =
    placeholder === 'blur' && !img.alpha
      ? { backgroundImage: `url(${img.blur})`, backgroundSize: 'cover', backgroundPosition: 'center' }
      : placeholder === 'color' && !img.alpha
        ? { backgroundColor: img.color }
        : {}
  return (
    <picture className={className}>
      <source type="image/avif" srcSet={srcSet(img, 'avif')} sizes={sizes} />
      <source type="image/webp" srcSet={srcSet(img, 'webp')} sizes={sizes} />
      <img
        src={`${img.src}-${fallbackW}.webp`}
        alt={alt}
        width={img.w}
        height={img.h}
        loading={priority ? 'eager' : 'lazy'}
        decoding={priority ? 'sync' : 'async'}
        fetchPriority={priority ? 'high' : 'auto'}
        className={imgClassName}
        style={{ ...bg, ...style }}
        draggable={draggable}
      />
    </picture>
  )
}
