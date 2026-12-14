'use client'

import type { gsap as GsapType } from 'gsap'
import type { ScrollTrigger as ScrollTriggerType } from 'gsap/ScrollTrigger'

export type GsapModules = { gsap: typeof GsapType; ScrollTrigger: typeof ScrollTriggerType }

let loading: Promise<GsapModules> | null = null

/**
 * Memuat GSAP + ScrollTrigger secara dinamis (chunk terpisah, setelah konten tampil)
 * agar tidak membebani pemuatan awal di HP (audit Des 2026 #3). Plugin diregistrasi sekali.
 */
export function loadGsap(): Promise<GsapModules> {
  if (!loading) {
    loading = Promise.all([import('gsap'), import('gsap/ScrollTrigger')]).then(([g, st]) => {
      g.gsap.registerPlugin(st.ScrollTrigger)
      // ScrollTrigger tidak menghitung ulang saat address bar mobile bergerak.
      st.ScrollTrigger.config({ ignoreMobileResize: true })
      return { gsap: g.gsap, ScrollTrigger: st.ScrollTrigger }
    })
  }
  return loading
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
