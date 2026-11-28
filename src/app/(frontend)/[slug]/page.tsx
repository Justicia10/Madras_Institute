import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { PreviewBanner } from '@/components/editorial/PreviewBanner'
import { ReadingProgress } from '@/components/editorial/ReadingProgress'
import { RichText } from '@/components/editorial/RichText'
import { TableOfContents } from '@/components/editorial/TableOfContents'
import { ArrowLink } from '@/components/ui/primitives'
import { extractToc, type LexicalRoot } from '@/lib/lexical'
import { getPageBySlug } from '@/lib/queries'
import { isValidSlug } from '@/lib/slugify'

export const revalidate = 300

type Params = Promise<{ slug: string }>

export async function generateStaticParams() {
  return []
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params
  if (!isValidSlug(slug)) return {}
  const { page, isPreview } = await getPageBySlug(slug)
  if (!page) return { title: 'Halaman tidak ditemukan' }
  return {
    title: page.meta?.title || page.title,
    description: page.meta?.description || page.summary || undefined,
    alternates: { canonical: `/${page.slug}` },
    robots: isPreview ? { index: false, follow: false } : undefined,
  }
}

/** Halaman editorial dari koleksi `pages` (mis. esai filosofis, latar belakang). */
export default async function CmsPage({ params }: { params: Params }) {
  const { slug } = await params
  if (!isValidSlug(slug)) notFound()
  const { page, isPreview } = await getPageBySlug(slug)
  if (!page) notFound()
  const toc = extractToc(page.content as LexicalRoot)

  return (
    <>
      <ReadingProgress targetId="isi-halaman" />
      <article aria-labelledby="judul-halaman">
        <header className="bg-ivory pb-14 pt-[calc(var(--header-h)+4rem)] md:pb-20 md:pt-[calc(var(--header-h)+6rem)]">
          <div className="container-x">
            {page.kicker && <p className="eyebrow text-gold-deep">{page.kicker}</p>}
            <h1 id="judul-halaman" className="mt-6 max-w-4xl font-serif text-[clamp(2.3rem,1.5rem+3.6vw,4.6rem)] leading-[1.05] text-navy-deep">
              {page.title}
            </h1>
            {page.summary && (
              <p className="mt-6 max-w-2xl font-serif text-xl italic leading-relaxed text-ink-soft md:text-2xl">{page.summary}</p>
            )}
          </div>
        </header>
        <div className="bg-paper py-14 md:py-20">
          <div className="container-x grid gap-12 lg:grid-cols-12">
            <aside className="lg:col-span-3">
              <TableOfContents items={toc} variant="sidebar" />
            </aside>
            <div id="isi-halaman" className="min-w-0 lg:col-span-8">
              <TableOfContents items={toc} variant="inline" />
              <RichText data={page.content} />
              <div className="mt-16 border-t border-line pt-8">
                <ArrowLink href="/tentang">Kembali ke Tentang Madras</ArrowLink>
              </div>
            </div>
          </div>
        </div>
      </article>
      {isPreview && <PreviewBanner path={`/${page.slug}`} />}
    </>
  )
}
