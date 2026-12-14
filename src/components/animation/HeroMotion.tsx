'use client'

import { useEffect, useRef, type ReactNode } from 'react'

import { INTRO_DONE_EVENT, isIntroPlaying, loadGsap, MEDIA } from './gsap'

/**
 * Layered parallax hero. Anak dengan `data-depth` (0–1) bergerak dengan
 * kecepatan berbeda saat hero digulir keluar; `data-hero-in` dianimasikan
 * masuk setelah entrance scene selesai. Scroll tetap native (scrub, tanpa pin).
 */
export function HeroMotion({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLElement>(null)

  useEffect(() => {
    const root = ref.current
    if (!root) return
    // Dicatat sinkron: animasi masuk hero hanya dipakai bila intro diputar.
    // Pada kunjungan ulang hero langsung tampil (lebih cepat, tanpa kedipan).
    const withIntro = isIntroPlaying()
    let mm: gsap.MatchMedia | null = null
    let cancelled = false

    loadGsap().then(({ gsap }) => {
      if (cancelled) return
      mm = gsap.matchMedia()
      mm.add({ desktop: MEDIA.desktop, tablet: MEDIA.tablet, mobile: MEDIA.mobile }, (context) => {
        const { desktop, tablet } = context.conditions as Record<string, boolean>
        // Mobile: amplitudo kecil dan lebih sedikit lapisan.
        const amplitude = desktop ? 220 : tablet ? 140 : 70
        const layers = gsap.utils.toArray<HTMLElement>(root.querySelectorAll('[data-depth]'))

        layers.forEach((layer) => {
          const depth = Number(layer.dataset.depth ?? 0)
          if (!desktop && layer.dataset.desktopOnly !== undefined) return
          gsap.to(layer, {
            y: () => depth * amplitude,
            ease: 'none',
            scrollTrigger: {
              trigger: root,
              start: 'top top',
              end: 'bottom top',
              scrub: desktop ? 0.6 : true,
              invalidateOnRefresh: true,
            },
          })
        })

        const content = root.querySelector('[data-hero-fade]')
        if (content) {
          gsap.to(content, {
            autoAlpha: 0.15,
            ease: 'none',
            scrollTrigger: { trigger: root, start: 'top top', end: 'bottom 30%', scrub: true },
          })
        }

        if (!withIntro) return
        const entering = root.querySelectorAll('[data-hero-in]')
        const tl = gsap.timeline({ paused: true })
        tl.from(entering, {
          y: 36,
          autoAlpha: 0,
          duration: 1.1,
          ease: 'expo.out',
          stagger: 0.09,
        })
        const play = () => tl.play()
        if (isIntroPlaying()) {
          window.addEventListener(INTRO_DONE_EVENT, play, { once: true })
        } else {
          play()
        }
        return () => window.removeEventListener(INTRO_DONE_EVENT, play)
      })
    })

    return () => {
      cancelled = true
      mm?.revert()
    }
  }, [])

  return (
    <section ref={ref} className={className}>
      {children}
    </section>
  )
}
