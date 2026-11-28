import Image from 'next/image'
import Link from 'next/link'

import { HeroMotion } from '@/components/animation/HeroMotion'
import { MOTTO, SITE_TAGLINE } from '@/content/institution'

/**
 * Hero beranda dengan layered parallax: latar (garis kitab & cahaya),
 * kaligrafi akar kata دَرَسَ, emblem resmi, dan tipografi — masing-masing
 * `data-depth` berbeda.
 */
export function HomeHero() {
  return (
    <HeroMotion className="grain relative isolate flex min-h-[100svh] items-end overflow-hidden bg-night pb-16 pt-[calc(var(--header-h)+3rem)] text-ivory md:items-center md:pb-24">
      {/* Lapisan 1 — latar */}
      <div aria-hidden data-depth="0.15" className="ruled-lines pointer-events-none absolute inset-[-10%_0] opacity-30" />
      <div
        aria-hidden
        data-depth="0.25"
        className="pointer-events-none absolute -left-32 top-1/4 h-[36rem] w-[36rem] rounded-full bg-navy/60 blur-[140px]"
      />
      <div
        aria-hidden
        data-depth="0.35"
        className="pointer-events-none absolute right-[8%] top-[12%] h-[22rem] w-[22rem] rounded-full bg-gold/15 blur-[110px]"
      />

      {/* Lapisan 2 — kaligrafi akar kata darasa */}
      <p
        aria-hidden
        lang="ar"
        dir="rtl"
        data-depth="0.55"
        data-desktop-only
        className="pointer-events-none absolute -right-[4%] top-[10%] select-none font-arabic text-[clamp(10rem,28vw,26rem)] leading-none text-ivory/[0.045]"
      >
        دَرَسَ
      </p>

      {/* Lapisan 3 — emblem resmi */}
      <div
        aria-hidden
        data-depth="0.3"
        className="pointer-events-none absolute right-[-12%] top-[14%] w-[78vw] max-w-[34rem] opacity-25 sm:right-[-4%] sm:opacity-35 md:right-[6%] md:top-1/2 md:w-[38vw] md:-translate-y-1/2 md:opacity-100"
      >
        <div className="relative aspect-[800/694]">
          <Image src="/brand/emblem.png" alt="" fill sizes="(min-width: 768px) 38vw, 78vw" preload className="object-contain" />
        </div>
      </div>

      {/* Lapisan 4 — tipografi */}
      <div className="container-x relative" data-depth="-0.12">
        <div data-hero-fade className="max-w-3xl">
          <p data-hero-in className="eyebrow text-gold">
            {SITE_TAGLINE}
          </p>
          <h1
            data-hero-in
            className="mt-7 font-serif text-[length:var(--text-display)] font-normal leading-[var(--text-display--line-height)] tracking-[-0.015em]"
          >
            Menjaga akar,
            <br />
            <em className="text-gold-soft">menumbuhkan</em> cabang.
          </h1>
          <p data-hero-in className="mt-8 max-w-xl text-[1.08rem] leading-relaxed text-ivory/75">
            Madras Institute adalah ikhtiar keilmuan untuk merawat tradisi melalui{' '}
            <em className="text-ivory">ngaderes</em> dan membaca persoalan zaman melalui{' '}
            <em className="text-ivory">dirasah</em>.
          </p>
          <div data-hero-in className="mt-10 flex flex-wrap gap-3">
            <Link href="/tulisan" className="btn btn-gold">
              Baca tulisan
            </Link>
            <Link href="/tentang" className="btn btn-ghost-light">
              Mengenal Madras
            </Link>
          </div>
          <div data-hero-in className="mt-14 border-l border-gold/50 pl-5">
            <p lang="ar" dir="rtl" className="text-left text-[1.7rem] text-gold">
              {MOTTO.arabic}
            </p>
            <p className="text-sm text-ivory/60">{MOTTO.translation}</p>
          </div>
        </div>
      </div>

      <div aria-hidden className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-[0.65rem] uppercase tracking-[0.3em] text-ivory/40 md:flex">
        Gulir
        <span className="block h-10 w-px animate-pulse bg-gradient-to-b from-gold to-transparent" />
      </div>
    </HeroMotion>
  )
}
