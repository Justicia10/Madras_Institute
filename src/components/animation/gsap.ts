'use client'

import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

let registered = false

/** Registrasi plugin GSAP sekali, hanya di client. */
export function getGsap() {
  if (!registered && typeof window !== 'undefined') {
    gsap.registerPlugin(ScrollTrigger)
    // Animasi dijeda otomatis saat tab tidak aktif (lagSmoothing bawaan),
    // dan ScrollTrigger tidak menghitung ulang saat address bar mobile bergerak.
    ScrollTrigger.config({ ignoreMobileResize: true })
    registered = true
  }
  return { gsap, ScrollTrigger }
}

export const MEDIA = {
  desktop: '(min-width: 1024px) and (prefers-reduced-motion: no-preference)',
  tablet: '(min-width: 640px) and (max-width: 1023px) and (prefers-reduced-motion: no-preference)',
  mobile: '(max-width: 639px) and (prefers-reduced-motion: no-preference)',
  motion: '(prefers-reduced-motion: no-preference)',
  reduce: '(prefers-reduced-motion: reduce)',
} as const

export const INTRO_DONE_EVENT = 'madras:intro-done'

/** True bila entrance scene sedang/akan diputar pada pemuatan ini. */
export function isIntroPlaying(): boolean {
  return document.documentElement.getAttribute('data-intro') === 'play'
}
