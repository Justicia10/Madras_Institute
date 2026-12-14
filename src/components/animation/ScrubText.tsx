'use client'

import { useEffect, useRef } from 'react'

import { loadGsap, MEDIA } from './gsap'

type ScrubTextProps = {
  text: string
  className?: string
  /** Kata yang diberi aksen emas (dibandingkan tanpa tanda baca). */
  accents?: string[]
  as?: 'p' | 'h2' | 'blockquote'
  id?: string
}

/**
 * Narasi filosofi: kata-kata "menyala" satu per satu mengikuti scroll.
 * Teks lengkap selalu ada di DOM (aksesibel & terbaca tanpa animasi). Pinning
 * hanya di desktop; di mobile cukup scrub ringan; reduced-motion: statis.
 */
export function ScrubText({ text, className, accents = [], as = 'p', id }: ScrubTextProps) {
  const ref = useRef<HTMLElement>(null)
  const words = text.split(/\s+/)
  const accentSet = new Set(accents.map((a) => a.toLowerCase()))

  useEffect(() => {
    const el = ref.current
    if (!el) return
    let mm: gsap.MatchMedia | null = null
    let cancelled = false
    loadGsap().then(({ gsap }) => {
      if (cancelled) return
      mm = gsap.matchMedia()

      mm.add({ desktop: MEDIA.desktop, motion: MEDIA.motion }, (context) => {
        const { desktop, motion } = context.conditions as Record<string, boolean>
        if (!motion) return
        const spans = el.querySelectorAll('[data-word]')
        const pinTarget = desktop ? el.closest('[data-pin]') : null
        gsap.fromTo(
          spans,
          { opacity: 0.16 },
          {
            opacity: 1,
            ease: 'none',
            stagger: 0.08,
            scrollTrigger: pinTarget
              ? {
                  trigger: pinTarget,
                  start: 'top top',
                  end: '+=90%',
                  scrub: 0.5,
                  pin: true,
                  anticipatePin: 1,
                }
              : { trigger: el, start: 'top 80%', end: 'bottom 45%', scrub: true },
          },
        )
      })
    })
    return () => {
      cancelled = true
      mm?.revert()
    }
  }, [text])

  const Tag = as
  return (
    <Tag ref={ref as never} id={id} className={className}>
      {words.map((word, i) => {
        const bare = word.replace(/[.,:;—!?]/g, '').toLowerCase()
        return (
          <span key={i}>
            <span data-word className={accentSet.has(bare) ? 'italic text-gold' : undefined}>
              {word}
            </span>
            {i < words.length - 1 ? ' ' : ''}
          </span>
        )
      })}
    </Tag>
  )
}
