'use client'

/* Lapisan emblem diambil dari file logo resmi (dipisah per warna/bagian
   tanpa digambar ulang) agar dapat dianimasikan satu per satu. */
import Image from 'next/image'
import { useCallback, useEffect, useRef } from 'react'

import { type GsapModules, INTRO_DONE_EVENT, isIntroPlaying, loadGsap } from './gsap'

const LAYERS = ['pages', 'base', 'nib', 'dot'] as const
const NAME = 'MADRAS INSTITUTE'

/**
 * Entrance scene beranda: latar gelap → titik emas → emblem pena/buku →
 * nama MADRAS INSTITUTE → transisi halus ke hero. Diputar sekali per sesi,
 * dapat dilewati (tombol / Escape), tidak menunggu request apa pun.
 */
export function IntroScene() {
  const rootRef = useRef<HTMLDivElement>(null)
  const skipRef = useRef<HTMLButtonElement>(null)
  const timelineRef = useRef<gsap.core.Timeline | null>(null)
  const doneRef = useRef(false)
  const gsapRef = useRef<GsapModules['gsap'] | null>(null)

  const finish = useCallback(() => {
    if (doneRef.current) return
    doneRef.current = true
    try {
      sessionStorage.setItem('madras:intro', '1')
    } catch {
      // sessionStorage bisa diblokir; abaikan.
    }
    document.documentElement.removeAttribute('data-intro')
    window.dispatchEvent(new Event(INTRO_DONE_EVENT))
  }, [])

  const skip = useCallback(() => {
    const root = rootRef.current
    timelineRef.current?.kill()
    const gsap = gsapRef.current
    if (!root || !gsap) return finish()
    gsap.to(root, { autoAlpha: 0, duration: 0.35, ease: 'power2.out', onComplete: finish })
  }, [finish])

  useEffect(() => {
    if (!isIntroPlaying()) return
    const root = rootRef.current
    if (!root) return finish()

    skipRef.current?.focus({ preventScroll: true })

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') skip()
    }
    window.addEventListener('keydown', onKey)

    let ctx: gsap.Context | null = null
    let cancelled = false
    // GSAP dimuat dinamis; selama dimuat, lapisan tetap tersembunyi oleh CSS
    // dan pengaman 6 dtk tetap berlaku bila pemuatan gagal.
    loadGsap().then(({ gsap }) => {
      if (cancelled) return
      gsapRef.current = gsap
      ctx = gsap.context(() => {
        const q = gsap.utils.selector(root)
        const tl = gsap.timeline({
          defaults: { ease: 'power3.out' },
          onComplete: finish,
        })
        timelineRef.current = tl
        // Dipercepat ±1,6× (total ±2,5 dtk) agar konten lebih cepat tampil (audit Des 2026 #3).
        tl.timeScale(1.6)

        gsap.set(q('[data-layer]'), { autoAlpha: 0 })
        gsap.set(q('[data-letter]'), { autoAlpha: 0, yPercent: 60 })

        tl.fromTo(
          q('[data-layer="dot"]'),
          { autoAlpha: 0, scale: 0.2, transformOrigin: '50% 12%' },
          { autoAlpha: 1, scale: 1, duration: 0.7, ease: 'back.out(2)' },
          0.25,
        )
          .fromTo(
            q('[data-glow]'),
            { autoAlpha: 0, scale: 0.4 },
            { autoAlpha: 1, scale: 1, duration: 1.1, ease: 'power2.out' },
            0.3,
          )
          .fromTo(
            q('[data-layer="nib"]'),
            { autoAlpha: 0, y: 26 },
            { autoAlpha: 1, y: 0, duration: 0.7 },
            0.75,
          )
          .fromTo(
            q('[data-layer="pages"]'),
            { autoAlpha: 0, clipPath: 'inset(0% 50% 0% 50%)' },
            { autoAlpha: 1, clipPath: 'inset(0% 0% 0% 0%)', duration: 0.9, ease: 'expo.out' },
            1.05,
          )
          .fromTo(
            q('[data-layer="base"]'),
            { autoAlpha: 0, clipPath: 'inset(0% 50% 0% 50%)' },
            { autoAlpha: 1, clipPath: 'inset(0% 0% 0% 0%)', duration: 0.8, ease: 'expo.out' },
            1.25,
          )
          .to(
            q('[data-letter]'),
            { autoAlpha: 1, yPercent: 0, duration: 0.6, stagger: 0.035 },
            1.55,
          )
          .fromTo(
            q('[data-rule]'),
            { scaleX: 0 },
            { scaleX: 1, duration: 0.8, ease: 'expo.inOut' },
            1.7,
          )
          .to(
            q('[data-stage]'),
            { scale: 0.94, autoAlpha: 0, duration: 0.6, ease: 'power2.in' },
            2.85,
          )
          .to(root, { clipPath: 'inset(0% 0% 100% 0%)', duration: 0.9, ease: 'expo.inOut' }, 3.05)
      }, root)
    }, finish)

    return () => {
      cancelled = true
      window.removeEventListener('keydown', onKey)
      ctx?.revert()
    }
  }, [finish, skip])

  return (
    <div
      ref={rootRef}
      className="intro-scene fixed inset-0 z-[90] items-center justify-center bg-night text-ivory"
      style={{ clipPath: 'inset(0% 0% 0% 0%)' }}
    >
      <div data-stage className="flex flex-col items-center" aria-hidden>
        <div className="relative w-[min(46vw,15rem)]">
          <div
            data-glow
            className="absolute left-1/2 top-[6%] h-[70%] w-[70%] -translate-x-1/2 rounded-full bg-gold/25 blur-3xl"
          />
          <div className="relative aspect-[800/694]">
            {LAYERS.map((layer) => (
              <Image
                key={layer}
                data-layer={layer}
                src={`/brand/emblem-${layer}.png`}
                alt=""
                fill
                sizes="240px"
                preload
                className="object-contain"
              />
            ))}
          </div>
        </div>
        <p className="mt-10 flex overflow-hidden font-sans text-[clamp(0.95rem,2.6vw,1.35rem)] font-medium tracking-[0.55em] text-ivory">
          {NAME.split('').map((ch, i) => (
            <span key={i} data-letter className="inline-block whitespace-pre">
              {ch}
            </span>
          ))}
        </p>
        <span data-rule className="mt-5 block h-px w-24 origin-center bg-gold" />
      </div>
      <button
        ref={skipRef}
        type="button"
        onClick={skip}
        className="absolute bottom-[max(1.5rem,env(safe-area-inset-bottom))] right-6 rounded-full border border-white/15 px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-ivory/70 transition-colors hover:border-gold hover:text-gold-soft"
      >
        Lewati intro
      </button>
      <span className="sr-only" role="status">
        Madras Institute
      </span>
    </div>
  )
}
