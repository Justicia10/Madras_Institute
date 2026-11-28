import Image from 'next/image'

import type { Media } from '@/payload-types'

type SizeName = 'thumbnail' | 'card' | 'wide' | 'og'

type CmsImageProps = {
  media: Media | number | null | undefined
  size?: SizeName
  className?: string
  sizes?: string
  preload?: boolean
  fill?: boolean
  /** Paksa alt kosong untuk gambar dekoratif. */
  decorative?: boolean
}

/** Gambar dari koleksi Media dengan fallback rapi bila data tidak lengkap. */
export function CmsImage({ media, size, className, sizes, preload, fill, decorative }: CmsImageProps) {
  if (!media || typeof media !== 'object') return null
  const variant = size ? media.sizes?.[size] : undefined
  const url = variant?.url || media.url
  if (!url) return null
  const width = variant?.width || media.width || 1200
  const height = variant?.height || media.height || 800
  const alt = decorative ? '' : media.alt || ''
  const position =
    typeof media.focalX === 'number' && typeof media.focalY === 'number'
      ? `${media.focalX}% ${media.focalY}%`
      : undefined

  if (fill) {
    return (
      <Image
        src={url}
        alt={alt}
        fill
        sizes={sizes ?? '100vw'}
        preload={preload}
        className={className}
        style={position ? { objectPosition: position } : undefined}
      />
    )
  }
  return (
    <Image
      src={url}
      alt={alt}
      width={width}
      height={height}
      sizes={sizes}
      preload={preload}
      className={className}
    />
  )
}
