import Link from 'next/link'

import { Reveal } from '@/components/animation/Reveal'
import { ScrubText } from '@/components/animation/ScrubText'
import { FeaturePostCard, PostCard } from '@/components/editorial/PostCard'
import { ArrowLink, EmptyState, SectionIntro } from '@/components/ui/primitives'
import { CORE_VALUES, MOTTO, NAME_PHILOSOPHY, PILLARS } from '@/content/institution'
import type { Post, Program } from '@/payload-types'

/** Narasi "Mengapa Madras?" — text reveal mengikuti scroll (pin di desktop). */
export function PhilosophySection() {
  return (
    <section aria-labelledby="filosofi-judul" className="relative overflow-hidden bg-ivory">
      <div data-pin className="container-x flex min-h-[100svh] flex-col justify-center py-24 lg:py-0">
        <p className="eyebrow text-gold-deep" id="filosofi-judul">
          Mengapa Madras?
        </p>
        <ScrubText
          as="h2"
          text={NAME_PHILOSOPHY.statement}
          accents={['darasa:', 'darasa']}
          className="mt-8 max-w-5xl font-serif text-[clamp(1.85rem,1.2rem+2.9vw,4rem)] leading-[1.14] text-navy-deep"
        />
        <p className="mt-10 max-w-2xl text-[1.05rem] leading-relaxed text-ink-soft">
          Dalam morfologi Arab, <em>madras</em> bermakna tempat, waktu, sekaligus peristiwa belajar —
          lebih luas dari <em>madrasah</em>. Sebuah ruang belajar yang tidak mengenal kata selesai.
        </p>
      </div>
    </section>
  )
}

export function TwoSpiritsSection() {
  return (
    <section aria-labelledby="dua-semangat" className="relative bg-paper py-24 md:py-36">
      <Reveal className="container-x">
        <SectionIntro
          id="dua-semangat"
          eyebrow="Dua semangat"
          title={
            <>
              Merawat warisan, <em className="text-gold-deep">berdialog</em> dengan zaman.
            </>
          }
        />
        <div className="mt-16 grid gap-px overflow-hidden rounded-sm bg-line md:grid-cols-2">
          {[
            { term: 'Ngaderes', ar: '', note: 'Merawat tradisi', body: NAME_PHILOSOPHY.ngaderes, n: '01' },
            { term: 'Dirasah', ar: 'دِرَاسَة', note: 'Membaca zaman', body: NAME_PHILOSOPHY.dirasah, n: '02' },
          ].map((item) => (
            <article key={item.term} data-reveal className="relative bg-paper p-8 md:p-12">
              <div className="flex items-baseline justify-between gap-4">
                <span className="font-serif text-sm text-gold-deep">{item.n}</span>
                {item.ar ? (
                  <span lang="ar" dir="rtl" className="text-3xl text-gold">
                    {item.ar}
                  </span>
                ) : (
                  <span className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-deep">{item.note}</span>
                )}
              </div>
              <h3 className="mt-10 font-serif text-4xl text-navy-deep md:text-5xl">{item.term}</h3>
              <p className="mt-5 max-w-md leading-relaxed text-ink-soft">{item.body}</p>
            </article>
          ))}
        </div>
        <blockquote data-reveal className="mx-auto mt-20 max-w-3xl text-center">
          <p className="font-serif text-[clamp(1.4rem,1.1rem+1.2vw,2.1rem)] italic leading-snug text-navy-deep">
            “{NAME_PHILOSOPHY.positionReason}”
          </p>
          <footer className="mt-5 text-sm text-ink-soft">— Esai filosofis Madras Institute</footer>
        </blockquote>
      </Reveal>
    </section>
  )
}

/** Empat pilar pengabdian — section gelap, staggered reveal. */
export function PillarsSection() {
  return (
    <section aria-labelledby="pilar-judul" className="grain relative overflow-hidden bg-navy-deep py-24 text-ivory md:py-36">
      <div aria-hidden className="ruled-lines pointer-events-none absolute inset-0 opacity-20" />
      <Reveal className="container-x relative" stagger={0.14}>
        <SectionIntro
          tone="dark"
          id="pilar-judul"
          eyebrow="Empat pilar pengabdian"
          title="Fondasi yang menopang ikhtiar kami."
          lead="Empat pilar ini adalah orientasi dan cita-cita kelembagaan Madras — seperti fondasi geometris pada logo yang menopang pena dan buku."
        />
        <span data-reveal="line" aria-hidden className="mt-14 block h-px w-full bg-gold/60" />
        <ol className="grid gap-x-10 md:grid-cols-2 xl:grid-cols-4">
          {PILLARS.map((pillar) => (
            <li key={pillar.title} data-reveal className="border-b border-white/10 py-10 xl:border-b-0 xl:border-r xl:pr-8 xl:last:border-r-0">
              <div className="flex items-baseline justify-between">
                <span className="font-serif text-5xl text-gold">{pillar.numeral}</span>
                <span lang="ar" dir="rtl" className="text-2xl text-gold-soft/80">
                  {pillar.arabic}
                </span>
              </div>
              <h3 className="mt-8 font-serif text-3xl">{pillar.title}</h3>
              <p className="mt-4 text-[0.95rem] leading-relaxed text-ivory/70">{pillar.description}</p>
            </li>
          ))}
        </ol>
      </Reveal>
    </section>
  )
}

export function ProgramsSection({ programs }: { programs: Program[] }) {
  if (programs.length === 0) return null
  return (
    <section aria-labelledby="program-judul" className="relative bg-paper py-24 md:py-36">
      <Reveal className="container-x">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <SectionIntro
            id="program-judul"
            eyebrow="Program unggulan"
            title="Arah pengembangan keilmuan Madras."
            lead="Dirumuskan dalam profil lembaga sebagai pusat-pusat keunggulan dalam pendidikan, pengembangan ilmu, kaderisasi, dan diseminasi keilmuan Islam."
          />
          <div data-reveal className="shrink-0">
            <ArrowLink href="/program">Selengkapnya tentang program</ArrowLink>
          </div>
        </div>
        <ol className="mt-16 divide-y divide-line border-y border-line">
          {programs.map((program, i) => (
            <li key={program.id} data-reveal>
              <Link
                href={`/program#${program.slug}`}
                className="group grid gap-4 py-8 md:grid-cols-12 md:items-baseline md:py-10"
              >
                <span className="font-serif text-lg text-gold-deep md:col-span-1">{String(i + 1).padStart(2, '0')}</span>
                <span className="font-serif text-3xl text-navy-deep transition-colors group-hover:text-gold-deep md:col-span-4 md:text-4xl">
                  {program.title}
                </span>
                <span className="text-ink-soft md:col-span-6">{program.summary}</span>
                <span aria-hidden className="hidden text-right text-gold transition-transform duration-300 group-hover:translate-x-1 md:col-span-1 md:block">
                  →
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </Reveal>
    </section>
  )
}

export function LatestWritingsSection({ featured, posts }: { featured: Post | null; posts: Post[] }) {
  const rest = posts.filter((p) => p.id !== featured?.id)
  const lead = featured ?? rest.shift() ?? null
  return (
    <section aria-labelledby="tulisan-judul" className="relative bg-ivory py-24 md:py-36">
      <Reveal className="container-x">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <SectionIntro
            id="tulisan-judul"
            eyebrow="Madras Writings"
            title="Ruang gagasan, refleksi, dan tulisan."
            lead="Tulisan lepas para kontributor Madras — masing-masing dengan tema, sudut pandang, dan suaranya sendiri."
          />
          {lead && (
            <div data-reveal className="shrink-0">
              <ArrowLink href="/tulisan">Semua tulisan</ArrowLink>
            </div>
          )}
        </div>
        <div className="mt-16">
          {lead ? (
            <>
              <FeaturePostCard post={lead} headingLevel="h3" />
              {rest.length > 0 && (
                <div className="mt-20 grid gap-x-10 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
                  {rest.slice(0, 3).map((post) => (
                    <PostCard key={post.id} post={post} />
                  ))}
                </div>
              )}
            </>
          ) : (
            <EmptyState title="Tulisan pertama sedang disiapkan.">
              Para kontributor Madras sedang menulis. Kembali lagi tidak lama lagi.
            </EmptyState>
          )}
        </div>
      </Reveal>
    </section>
  )
}


/** Penutup: motto & nilai inti. */
export function ClosingSection() {
  return (
    <section aria-labelledby="motto-judul" className="grain relative overflow-hidden bg-night py-28 text-ivory md:py-40">
      <div aria-hidden className="pointer-events-none absolute left-1/2 top-1/2 h-[40rem] w-[40rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gold/10 blur-[150px]" />
      <Reveal className="container-x relative text-center">
        <p data-reveal className="eyebrow justify-center text-gold">
          Motto
        </p>
        <h2 id="motto-judul" data-reveal className="mt-8">
          <span lang="ar" dir="rtl" className="block font-arabic text-[clamp(3rem,2rem+5vw,6.5rem)] leading-tight text-gold">
            {MOTTO.arabic}
          </span>
          <span className="mt-4 block font-serif text-[clamp(1.4rem,1.1rem+1.4vw,2.4rem)] italic text-ivory/85">
            {MOTTO.translation}
          </span>
        </h2>
        <span data-reveal="line" aria-hidden className="mx-auto mt-16 block h-px w-full max-w-3xl bg-white/15" />
        <ul className="mx-auto mt-12 flex max-w-5xl flex-wrap justify-center gap-x-10 gap-y-8">
          {CORE_VALUES.map((value) => (
            <li key={value.name} data-reveal className="min-w-36">
              <span lang="ar" dir="rtl" className="block text-2xl text-gold-soft">
                {value.arabic}
              </span>
              <span className="mt-1 block text-sm font-semibold tracking-wide">{value.name}</span>
              <span className="block text-xs text-ivory/55">{value.meaning}</span>
            </li>
          ))}
        </ul>
      </Reveal>
    </section>
  )
}
