import type { Metadata } from 'next'
import Image from 'next/image'

import { Reveal } from '@/components/animation/Reveal'
import { ArrowLink, PageHero, SectionIntro } from '@/components/ui/primitives'
import {
  ABOUT_PARAGRAPHS,
  APPROACHES,
  BACKGROUND_PAGE_SLUG,
  BACKGROUND_SUMMARY,
  BRAND_COLORS,
  CORE_VALUES,
  ESSAY_PAGE_SLUG,
  LOGO_MEANINGS,
  MISSIONS,
  MOTTO,
  NAME_PHILOSOPHY,
  SINCE_LABEL,
  TEAM,
  VISION,
} from '@/content/institution'
import { publishedPageExists } from '@/lib/queries'

export const revalidate = 300

export const metadata: Metadata = {
  title: 'Tentang',
  description:
    'Filosofi nama, latar belakang, visi, misi, nilai, identitas, dan pengurus Madras Institute.',
  alternates: { canonical: '/tentang' },
}

const SECTIONS = [
  { id: 'tentang-kami', label: 'Tentang kami' },
  { id: 'nama', label: 'Makna nama' },
  { id: 'latar-belakang', label: 'Latar belakang' },
  { id: 'visi-misi', label: 'Visi & misi' },
  { id: 'nilai', label: 'Nilai' },
  { id: 'identitas', label: 'Identitas' },
  { id: 'pengurus', label: 'Pengurus' },
]

export default async function AboutPage() {
  const [hasEssay, hasBackground] = await Promise.all([
    publishedPageExists(ESSAY_PAGE_SLUG),
    publishedPageExists(BACKGROUND_PAGE_SLUG),
  ])

  return (
    <>
      <PageHero
        eyebrow="Tentang Madras Institute"
        title={
          <>
            Sebuah nama, sebuah ikhtiar, dan sebuah <em className="text-gold-soft">cita-cita keilmuan</em>.
          </>
        }
        lead="Madras Institute adalah sebuah ikhtiar yang masih belia — tumbuh dari kepedulian, dibesarkan oleh harapan, dan dirawat oleh orang-orang yang turut membidaninya."
      >
        <nav aria-label="Bagian halaman" className="mt-12 -mx-1 overflow-x-auto pb-2">
          <ul className="flex w-max gap-2 px-1">
            {SECTIONS.map((s) => (
              <li key={s.id}>
                <a
                  href={`#${s.id}`}
                  className="inline-flex min-h-11 items-center rounded-full border border-white/15 px-4 text-sm text-ivory/75 transition-colors hover:border-gold hover:text-gold-soft"
                >
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </PageHero>

      {/* Tentang kami */}
      <section id="tentang-kami" aria-labelledby="tentang-kami-judul" className="bg-paper py-20 md:py-28">
        <Reveal className="container-x grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p data-reveal className="eyebrow text-gold-deep">
              Tentang kami
            </p>
            <h2 id="tentang-kami-judul" data-reveal className="mt-5 font-serif text-4xl leading-tight text-navy-deep">
              Qiraah, ta’allum, dan tabligh.
            </h2>
          </div>
          <div className="space-y-6 text-[1.08rem] leading-relaxed text-ink lg:col-span-7 lg:col-start-6">
            {ABOUT_PARAGRAPHS.map((p, i) => (
              <p key={i} data-reveal>
                {p}
              </p>
            ))}
          </div>
        </Reveal>
      </section>

      {/* Makna nama */}
      <section id="nama" aria-labelledby="nama-judul" className="bg-ivory py-20 md:py-28">
        <Reveal className="container-x">
          <SectionIntro
            id="nama-judul"
            eyebrow="Mengapa Madras?"
            title={
              <>
                Dari akar kata <em className="text-gold-deep">darasa</em>.
              </>
            }
          />
          <div className="mt-14 grid gap-10 md:grid-cols-3">
            {NAME_PHILOSOPHY.why.map((p, i) => (
              <p key={i} data-reveal className="border-t border-line pt-6 leading-relaxed text-ink-soft">
                {p}
              </p>
            ))}
          </div>
          <div className="mt-16 grid gap-px overflow-hidden rounded-sm bg-line md:grid-cols-2">
            <div data-reveal className="bg-ivory p-8 md:p-10">
              <h3 className="font-serif text-3xl text-navy-deep">Ngaderes</h3>
              <p className="mt-4 leading-relaxed text-ink-soft">{NAME_PHILOSOPHY.ngaderes}</p>
            </div>
            <div data-reveal className="bg-ivory p-8 md:p-10">
              <h3 className="font-serif text-3xl text-navy-deep">Dirasah</h3>
              <p className="mt-4 leading-relaxed text-ink-soft">{NAME_PHILOSOPHY.dirasah}</p>
            </div>
          </div>
          <p data-reveal className="mx-auto mt-14 max-w-3xl text-center font-serif text-2xl italic leading-snug text-navy-deep">
            {NAME_PHILOSOPHY.position}
          </p>
          {hasEssay && (
            <div data-reveal className="mt-10 text-center">
              <ArrowLink href={`/${ESSAY_PAGE_SLUG}`}>Baca esai filosofis selengkapnya</ArrowLink>
            </div>
          )}
        </Reveal>
      </section>

      {/* Latar belakang */}
      <section id="latar-belakang" aria-labelledby="latar-judul" className="grain relative overflow-hidden bg-night py-20 text-ivory md:py-28">
        <Reveal className="container-x relative">
          <SectionIntro
            tone="dark"
            id="latar-judul"
            eyebrow="Latar belakang"
            title="Memahami wahyu dengan perangkat keilmuan yang memadai."
          />
          <div className="mt-12 grid gap-8 text-ivory/75 lg:grid-cols-3">
            {BACKGROUND_SUMMARY.map((p, i) => (
              <p key={i} data-reveal className="leading-relaxed">
                {p}
              </p>
            ))}
          </div>
          <h3 data-reveal className="mt-20 eyebrow text-gold">
            Tiga pendekatan kajian
          </h3>
          <ol className="mt-8 grid gap-6 md:grid-cols-3">
            {APPROACHES.map((a, i) => (
              <li key={a.term} data-reveal className="rounded-sm border border-white/10 p-7">
                <span className="font-serif text-sm text-gold">0{i + 1}</span>
                <p className="mt-5 font-serif text-2xl italic">{a.term}</p>
                <p className="mt-1 text-sm font-semibold uppercase tracking-[0.15em] text-gold-soft">{a.label}</p>
                <p className="mt-4 text-[0.95rem] leading-relaxed text-ivory/70">{a.description}</p>
              </li>
            ))}
          </ol>
          {hasBackground && (
            <div data-reveal className="mt-12">
              <ArrowLink href={`/${BACKGROUND_PAGE_SLUG}`} tone="dark">
                Baca latar belakang lengkap
              </ArrowLink>
            </div>
          )}
        </Reveal>
      </section>

      {/* Visi & misi */}
      <section id="visi-misi" aria-labelledby="visi-judul" className="bg-paper py-20 md:py-28">
        <Reveal className="container-x">
          <p data-reveal className="eyebrow text-gold-deep">
            Visi
          </p>
          <h2 id="visi-judul" className="sr-only">
            Visi dan misi
          </h2>
          <p data-reveal lang="ar" dir="rtl" className="mt-8 text-right text-[clamp(1.5rem,1.2rem+1.2vw,2.3rem)] leading-[1.9] text-navy">
            {VISION.arabic}
          </p>
          <p data-reveal className="mt-6 max-w-4xl font-serif text-[clamp(1.4rem,1.15rem+1vw,2.1rem)] leading-snug text-navy-deep">
            {VISION.text}
          </p>

          <p data-reveal className="eyebrow mt-24 text-gold-deep">
            Misi
          </p>
          <ol className="mt-8 grid gap-px overflow-hidden rounded-sm bg-line md:grid-cols-2">
            {MISSIONS.map((m, i) => (
              <li key={m.title} data-reveal className="bg-paper p-8 md:p-10">
                <div className="flex items-baseline justify-between gap-4">
                  <h3 className="font-serif text-2xl text-navy-deep">{m.title}</h3>
                  <span className="font-serif text-gold-deep">0{i + 1}</span>
                </div>
                <p lang="ar" dir="rtl" className="mt-5 text-right text-xl text-navy/80">
                  {m.arabic}
                </p>
                <p className="mt-4 leading-relaxed text-ink-soft">{m.text}</p>
              </li>
            ))}
          </ol>
        </Reveal>
      </section>

      {/* Nilai */}
      <section id="nilai" aria-labelledby="nilai-judul" className="bg-navy-deep py-20 text-ivory md:py-28">
        <Reveal className="container-x">
          <div className="grid gap-12 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-6">
              <p data-reveal className="eyebrow text-gold">
                Motto
              </p>
              <p data-reveal lang="ar" dir="rtl" className="mt-6 text-right text-[clamp(2.5rem,2rem+3vw,4.5rem)] text-gold lg:text-left">
                {MOTTO.arabic}
              </p>
              <p data-reveal className="mt-2 font-serif text-2xl italic text-ivory/85">
                {MOTTO.translation}
              </p>
            </div>
            <div className="lg:col-span-5 lg:col-start-8">
              <h2 id="nilai-judul" data-reveal className="eyebrow text-gold">
                Nilai inti
              </h2>
              <ol className="mt-6 divide-y divide-white/10 border-y border-white/10">
                {CORE_VALUES.map((v) => (
                  <li key={v.name} data-reveal className="flex items-center justify-between gap-6 py-4">
                    <span>
                      <span className="block font-semibold">{v.name}</span>
                      <span className="block text-sm text-ivory/60">{v.meaning}</span>
                    </span>
                    <span lang="ar" dir="rtl" className="text-2xl text-gold-soft">
                      {v.arabic}
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </Reveal>
      </section>

      {/* Identitas */}
      <section id="identitas" aria-labelledby="identitas-judul" className="bg-ivory py-20 md:py-28">
        <Reveal className="container-x grid gap-14 lg:grid-cols-12 lg:items-center">
          <div data-reveal className="mx-auto w-full max-w-sm lg:col-span-5">
            <Image
              src="/brand/logo-vertical-dark.png"
              alt="Logo Madras Institute: mata pena emas di atas buku terbuka berwarna biru dongker dengan fondasi emas"
              width={900}
              height={969}
              sizes="(min-width: 1024px) 24rem, 80vw"
              className="h-auto w-full"
            />
            <p className="mt-4 text-center text-xs uppercase tracking-[0.25em] text-ink-soft">{SINCE_LABEL}</p>
          </div>
          <div className="lg:col-span-6 lg:col-start-7">
            <SectionIntro id="identitas-judul" eyebrow="Identitas" title="Pena, buku, dan fondasi." />
            <dl className="mt-10 space-y-6">
              {LOGO_MEANINGS.map((m) => (
                <div key={m.part} data-reveal className="grid gap-1 border-t border-line pt-5 sm:grid-cols-3 sm:gap-6">
                  <dt className="font-semibold text-navy-deep">{m.part}</dt>
                  <dd className="leading-relaxed text-ink-soft sm:col-span-2">{m.meaning}</dd>
                </div>
              ))}
            </dl>
            <ul className="mt-10 grid gap-4 sm:grid-cols-2">
              {BRAND_COLORS.map((c) => (
                <li key={c.name} data-reveal className="flex gap-4">
                  <span aria-hidden className="h-12 w-12 shrink-0 rounded-full" style={{ background: c.hex }} />
                  <span>
                    <span className="block font-semibold text-navy-deep">{c.name}</span>
                    <span className="block text-sm leading-relaxed text-ink-soft">{c.meaning}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
      </section>

      {/* Pengurus */}
      <section id="pengurus" aria-labelledby="pengurus-judul" className="bg-paper py-20 md:py-28">
        <Reveal className="container-x">
          <SectionIntro id="pengurus-judul" eyebrow="Struktur kepengurusan" title="Yang merawat ikhtiar ini." />
          <ul className="mt-14 grid gap-px overflow-hidden rounded-sm bg-line sm:grid-cols-2 lg:grid-cols-4">
            {TEAM.map((person) => (
              <li key={person.name} data-reveal className="bg-paper p-8">
                <span aria-hidden className="block h-px w-10 bg-gold" />
                <p className="mt-6 text-xs font-semibold uppercase tracking-[0.18em] text-gold-deep">{person.role}</p>
                <p className="mt-3 font-serif text-2xl leading-snug text-navy-deep">{person.name}</p>
              </li>
            ))}
          </ul>
        </Reveal>
      </section>
    </>
  )
}
