import type { Metadata } from 'next'

import { Reveal } from '@/components/animation/Reveal'
import { RichText } from '@/components/editorial/RichText'
import { CmsImage } from '@/components/ui/CmsImage'
import { EmptyState, PageHero } from '@/components/ui/primitives'
import { getPrograms } from '@/lib/queries'

export const revalidate = 300

export const metadata: Metadata = {
  title: 'Program',
  description:
    'Flagship programs Madras Institute: I’dad al-‘Ulama, Arabic Studies, Islamic Research, dan Madras Publishing.',
  alternates: { canonical: '/program' },
}

export default async function ProgramsPage() {
  const programs = await getPrograms()

  return (
    <>
      <PageHero
        eyebrow="Flagship programs"
        title={
          <>
            Pusat-pusat keunggulan untuk <em className="text-gold-soft">thaifah mutafaqqihuna fid diin</em>.
          </>
        }
        lead="Sebagai implementasi visi dan misi, Madras Institute mengembangkan sejumlah program unggulan dalam pendidikan, pengembangan ilmu, kaderisasi, dan diseminasi keilmuan Islam."
      />
      <section aria-label="Daftar program" className="bg-paper py-20 md:py-28">
        <div className="container-x">
          {programs.length === 0 ? (
            <EmptyState title="Informasi program sedang disiapkan." />
          ) : (
            <ol className="space-y-24 md:space-y-32">
              {programs.map((program, i) => (
                <li key={program.id} id={program.slug} className="scroll-mt-28">
                  <Reveal as="article" className="grid gap-10 lg:grid-cols-12">
                    <div className="lg:col-span-4">
                      <span data-reveal className="block font-serif text-7xl leading-none text-gold/70 md:text-8xl">
                        {String(i + 1).padStart(2, '0')}
                      </span>
                      {program.arabicTitle && (
                        <p data-reveal lang="ar" dir="rtl" className="mt-6 text-right text-3xl text-navy lg:text-left">
                          {program.arabicTitle}
                        </p>
                      )}
                    </div>
                    <div className="lg:col-span-7 lg:col-start-6">
                      <h2 data-reveal className="font-serif text-[clamp(2.2rem,1.6rem+2.4vw,3.6rem)] leading-tight text-navy-deep">
                        {program.title}
                      </h2>
                      <span data-reveal="line" aria-hidden className="mt-6 block h-px w-24 bg-gold" />
                      <p data-reveal className="mt-8 text-[1.1rem] leading-relaxed text-ink">
                        {program.summary}
                      </p>
                      {program.focus && program.focus.length > 0 && (
                        <ul data-reveal className="mt-8 flex flex-wrap gap-2">
                          {program.focus.map((f) => (
                            <li key={f.id ?? f.item} className="rounded-full border border-line px-4 py-1.5 text-sm text-ink-soft">
                              {f.item}
                            </li>
                          ))}
                        </ul>
                      )}
                      {program.coverImage && typeof program.coverImage === 'object' && (
                        <div data-reveal="image" className="relative mt-10 aspect-[16/9] overflow-hidden rounded-sm">
                          <CmsImage media={program.coverImage} size="wide" fill sizes="(min-width:1024px) 50vw, 100vw" className="object-cover" />
                        </div>
                      )}
                      {program.body && (
                        <div data-reveal className="mt-10">
                          <RichText data={program.body} />
                        </div>
                      )}
                    </div>
                  </Reveal>
                </li>
              ))}
            </ol>
          )}
          <p className="mx-auto mt-24 max-w-2xl border-t border-line pt-8 text-center text-sm leading-relaxed text-ink-soft">
            Program-program ini merupakan arah pengembangan yang dirumuskan dalam profil lembaga. Informasi
            kegiatan yang benar-benar berjalan akan diumumkan tersendiri.
          </p>
        </div>
      </section>
    </>
  )
}
