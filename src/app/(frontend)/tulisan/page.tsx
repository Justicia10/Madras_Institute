import type { Metadata } from 'next'
import Link from 'next/link'

import { Reveal } from '@/components/animation/Reveal'
import { Pagination } from '@/components/editorial/Pagination'
import { FeaturePostCard, PostCard } from '@/components/editorial/PostCard'
import { EmptyState, PageHero } from '@/components/ui/primitives'
import { getFeaturedPost, getPosts, getWritingFacets } from '@/lib/queries'

type SearchParams = Promise<Record<string, string | string[] | undefined>>

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v)?.trim() || undefined

export async function generateMetadata({ searchParams }: { searchParams: SearchParams }): Promise<Metadata> {
  const sp = await searchParams
  const filtered = Boolean(one(sp.q) || one(sp.kategori) || one(sp.penulis) || one(sp.halaman))
  return {
    title: 'Tulisan',
    description:
      'Madras Writings — ruang untuk membaca gagasan, refleksi, esai, dan tulisan para kontributor Madras Institute.',
    alternates: { canonical: '/tulisan' },
    // Variasi filter/pencarian tidak perlu diindeks terpisah.
    robots: filtered ? { index: false, follow: true } : undefined,
  }
}

export default async function WritingsPage({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams
  const q = one(sp.q)
  const category = one(sp.kategori)
  const author = one(sp.penulis)
  const pageNum = Math.max(1, Number.parseInt(one(sp.halaman) ?? '1', 10) || 1)
  const isFiltered = Boolean(q || category || author)

  const [facets, result, featured] = await Promise.all([
    getWritingFacets(),
    getPosts({ page: pageNum, category, author, q }),
    !isFiltered && pageNum === 1 ? getFeaturedPost() : Promise.resolve(null),
  ])

  const docs = featured ? result.docs.filter((d) => d.id !== featured.id) : result.docs
  const activeCategory = facets.categories.find((c) => c.slug === category)
  const activeAuthor = facets.authors.find((a) => a.slug === author)

  const linkWith = (patch: Record<string, string | undefined>) => {
    const params = new URLSearchParams()
    const next = { q, kategori: category, penulis: author, ...patch }
    for (const [k, v] of Object.entries(next)) if (v) params.set(k, v)
    const s = params.toString()
    return s ? `/tulisan?${s}` : '/tulisan'
  }

  return (
    <>
      <PageHero
        eyebrow="Madras Writings"
        title={
          <>
            Ruang untuk <em className="text-gold-soft">gagasan</em>, refleksi, dan tulisan.
          </>
        }
        lead="Esai, refleksi, opini, dan catatan para kontributor Madras — dengan tema, sudut pandang, dan karakter penulisan masing-masing."
      />

      <section className="bg-paper pb-24 pt-10 md:pb-32">
        <div className="container-x">
          {/* Filter & pencarian — form GET biasa, berfungsi tanpa JavaScript. */}
          <form role="search" action="/tulisan" method="get" className="grid gap-3 border-b border-line pb-8 md:grid-cols-12 md:items-end">
            <div className="md:col-span-6">
              <label htmlFor="cari" className="text-xs font-semibold uppercase tracking-[0.18em] text-ink-soft">
                Cari tulisan
              </label>
              <input
                id="cari"
                name="q"
                type="search"
                defaultValue={q}
                maxLength={100}
                placeholder="Judul, ringkasan, atau isi…"
                className="mt-2 h-12 w-full rounded-full border border-line bg-white px-5 text-base outline-none transition-colors placeholder:text-ink-soft/60 focus:border-navy"
              />
            </div>
            {facets.authors.length > 1 && (
              <div className="md:col-span-3">
                <label htmlFor="penulis" className="text-xs font-semibold uppercase tracking-[0.18em] text-ink-soft">
                  Penulis
                </label>
                <select
                  id="penulis"
                  name="penulis"
                  defaultValue={author ?? ''}
                  className="mt-2 h-12 w-full rounded-full border border-line bg-white px-5 text-base outline-none focus:border-navy"
                >
                  <option value="">Semua penulis</option>
                  {facets.authors.map((a) => (
                    <option key={a.id} value={a.slug}>
                      {a.name}
                    </option>
                  ))}
                </select>
              </div>
            )}
            {category && <input type="hidden" name="kategori" value={category} />}
            <div className="flex gap-2 md:col-span-3">
              <button type="submit" className="btn btn-ink flex-1">
                Terapkan
              </button>
              {isFiltered && (
                <Link href="/tulisan" className="btn btn-outline">
                  Reset
                </Link>
              )}
            </div>
          </form>

          {facets.categories.length > 0 && (
            <nav aria-label="Kategori tulisan" className="-mx-1 mt-6 overflow-x-auto pb-2">
              <ul className="flex w-max gap-2 px-1">
                <li>
                  <Link
                    href={linkWith({ kategori: undefined })}
                    aria-current={!category ? 'page' : undefined}
                    className={`inline-flex min-h-11 items-center rounded-full px-4 text-sm ${!category ? 'bg-navy text-ivory' : 'border border-line text-ink hover:border-navy'}`}
                  >
                    Semua
                  </Link>
                </li>
                {facets.categories.map((c) => (
                  <li key={c.id}>
                    <Link
                      href={linkWith({ kategori: c.slug })}
                      aria-current={category === c.slug ? 'page' : undefined}
                      className={`inline-flex min-h-11 items-center rounded-full px-4 text-sm ${category === c.slug ? 'bg-navy text-ivory' : 'border border-line text-ink hover:border-navy'}`}
                    >
                      {c.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          )}

          <p aria-live="polite" className="mt-8 text-sm text-ink-soft">
            {isFiltered
              ? `${result.totalDocs} tulisan${q ? ` untuk “${q}”` : ''}${activeCategory ? ` dalam ${activeCategory.name}` : ''}${activeAuthor ? ` oleh ${activeAuthor.name}` : ''}.`
              : result.totalDocs > 0
                ? `${result.totalDocs} tulisan terbit.`
                : ''}
          </p>

          {featured && (
            <Reveal className="mt-12 border-b border-line pb-16">
              <FeaturePostCard post={featured} />
            </Reveal>
          )}

          {docs.length > 0 ? (
            <Reveal className="mt-14 grid gap-x-10 gap-y-16 sm:grid-cols-2 lg:grid-cols-3">
              {docs.map((post) => (
                <PostCard key={post.id} post={post} headingLevel="h2" />
              ))}
            </Reveal>
          ) : (
            !featured && (
              <div className="mt-12">
                {isFiltered ? (
                  <EmptyState title="Tidak ada tulisan yang cocok." action={{ href: '/tulisan', label: 'Lihat semua tulisan' }}>
                    Coba kata kunci lain atau hapus filter.
                  </EmptyState>
                ) : (
                  <EmptyState title="Tulisan pertama sedang disiapkan.">
                    Para kontributor Madras sedang menulis. Kembali lagi tidak lama lagi.
                  </EmptyState>
                )}
              </div>
            )
          )}

          <Pagination
            page={result.page ?? pageNum}
            totalPages={result.totalPages}
            basePath="/tulisan"
            params={{ q, kategori: category, penulis: author }}
          />
        </div>
      </section>
    </>
  )
}
