'use client'

import { useEffect, useRef, type ReactNode } from 'react'

import { loadGsap, MEDIA } from './gsap'

type RevealProps = {
  children: ReactNode
  className?: string
  as?: 'div' | 'section' | 'ul' | 'ol' | 'article' | 'aside'
  id?: string
  /** Jeda antar elemen (detik). */
  stagger?: number
  'aria-labelledby'?: string
}

/**
 * Scroll-triggered reveal. Elemen turunan dengan atribut:
 * - `data-reveal`            → naik + muncul (staggered)
 * - `data-reveal="line"`     → garis emas tergambar dari kiri
 * - `data-reveal="image"`    → gambar tersingkap (clip-path)
 * Konten tetap terlihat bila JS/animasi tidak berjalan atau reduced-motion.
 */
export function Reveal({
  children,
  className,
  as = 'div',
  stagger = 0.12,
  id,
  ...rest
}: RevealProps) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const root = ref.current
    if (!root) return
    let mm: gsap.MatchMedia | null = null
    let cancelled = false
    loadGsap().then(({ gsap, ScrollTrigger }) => {
      if (cancelled) return
      mm = gsap.matchMedia()

      mm.add({ desktop: '(min-width: 768px)', motion: MEDIA.motion }, (context) => {
        const { desktop, motion } = context.conditions as Record<string, boolean>
        if (!motion) return

        const items = gsap.utils.toArray<HTMLElement>(
          root.querySelectorAll('[data-reveal=""], [data-reveal="up"]'),
        )
        const lines = gsap.utils.toArray<HTMLElement>(root.querySelectorAll('[data-reveal="line"]'))
        const images = gsap.utils.toArray<HTMLElement>(
          root.querySelectorAll('[data-reveal="image"]'),
        )
        const distance = desktop ? 48 : 24

        if (items.length) {
          gsap.set(items, { y: distance, autoAlpha: 0 })
          ScrollTrigger.batch(items, {
            start: 'top 88%',
            once: true,
            onEnter: (batch) =>
              gsap.to(batch, {
                y: 0,
                autoAlpha: 1,
                duration: desktop ? 1.1 : 0.8,
                ease: 'expo.out',
                stagger,
                overwrite: true,
              }),
          })
        }

        lines.forEach((line) => {
          gsap.fromTo(
            line,
            { scaleX: 0, transformOrigin: '0% 50%' },
            {
              scaleX: 1,
              duration: 1.4,
              ease: 'expo.inOut',
              scrollTrigger: { trigger: line, start: 'top 92%', once: true },
            },
          )
        })

        images.forEach((image) => {
          const inner = image.querySelector('img')
          gsap.fromTo(
            image,
            { clipPath: 'inset(12% 8% 12% 8%)' },
            {
              clipPath: 'inset(0% 0% 0% 0%)',
              duration: 1.4,
              ease: 'expo.out',
              scrollTrigger: { trigger: image, start: 'top 85%', once: true },
            },
          )
          if (inner) {
            gsap.fromTo(
              inner,
              { scale: 1.12 },
              {
                scale: 1,
                duration: 1.8,
                ease: 'expo.out',
                scrollTrigger: { trigger: image, start: 'top 85%', once: true },
              },
            )
          }
        })
      })
    })
    return () => {
      cancelled = true
      mm?.revert()
    }
  }, [stagger])

  // Elemen semantik dipilih lewat `as`; tipe ref disamakan (semua HTMLElement).
  const Tag = as as 'div'
  return (
    <Tag ref={ref} className={className} id={id} {...rest}>
      {children}
    </Tag>
  )
}
