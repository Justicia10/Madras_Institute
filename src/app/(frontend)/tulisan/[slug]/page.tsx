import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound, permanentRedirect } from 'next/navigation'

import { PostCard } from '@/components/editorial/PostCard'
import { PreviewBanner } from '@/components/editorial/PreviewBanner'
import { ReadingProgress } from '@/components/editorial/ReadingProgress'
import { RichText } from '@/components/editorial/RichText'
import { ShareActions } from '@/components/editorial/ShareActions'
import { TableOfContents } from '@/components/editorial/TableOfContents'
import { CmsImage } from '@/components/ui/CmsImage'
import { JsonLd } from '@/components/ui/primitives'
import { SITE_NAME } from '@/content/institution'
import { formatDate, formatReadingTime } from '@/lib/format'
import { extractToc, type LexicalRoot } from '@/lib/lexical'
import { getPostByPreviousSlug, getPostBySlug, getRelatedPosts } from '@/lib/queries'
import { absoluteUrl } from '@/lib/urls'
import type { Author, Category, Media, Tag } from '@/payload-types'

export const revalidate = 300

type Params = Promise<{ slug: string }>

export async function generateStaticParams() {
  // Halaman tulisan dibangun saat pertama diminta (ISR), bukan saat build.
  return []
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params
  const { post, isPreview } = await getPostBySlug(slug)
  if (!post) return { title: 'Tulisan tidak ditemukan' }
  const author = typeof post.author === 'object' ? (post.author as Author) : null
  const ogMedia = (post.meta?.image || post.coverImage) as Media | number | null | undefined
  const ogUrl =
    ogMedia && typeof ogMedia === 'object' ? ogMedia.sizes?.og?.url || ogMedia.url : '/og-default.png'
  const title = post.meta?.title || post.title
  const description = post.meta?.description || post.excerpt || undefined
  return {
    title,
    description,
    alternates: { canonical: `/tulisan/${post.slug}` },
    robots: isPreview ? { index: false, follow: false } : undefined,
    authors: author ? [{ name: author.name, url: absoluteUrl(`/penulis/${author.slug}`) }] : undefined,
    openGraph: {
      type: 'article',
      title,
      description,
      url: `/tulisan/${post.slug}`,
      publishedTime: post.publishedAt || undefined,
      modifiedTime: post.updatedAt,
      authors: author ? [author.name] : undefined,
      images: ogUrl ? [{ url: ogUrl, width: 1200, height: 630, alt: post.title }] : undefined,
    },
    twitter: { card: 'summary_large_image', title, description, images: ogUrl ? [ogUrl] : undefined },
  }
}

export default async function PostPage({ params }: { params: Params }) {
  const { slug } = await params
  const { post, isPreview } = await getPostBySlug(slug)

  if (!post) {
    const moved = await getPostByPreviousSlug(slug)
    if (moved?.slug) permanentRedirect(`/tulisan/${moved.slug}`)
    notFound()
  }

  const author = typeof post.author === 'object' ? (post.author as Author) : null
  const category = typeof post.category === 'object' ? (post.category as Category | null) : null
  const tags = (post.tags ?? []).filter((t): t is Tag => typeof t === 'object' && t !== null)
  const toc = extractToc(post.content as LexicalRoot)
  const related = isPreview ? [] : await getRelatedPosts(post, 3)
  const url = absoluteUrl(`/tulisan/${post.slug}`)
  const published = formatDate(post.publishedAt)
  const readingTime = formatReadingTime(post.readingTime)
  const cover = post.coverImage && typeof post.coverImage === 'object' ? (post.coverImage as Media) : null

  return (
    <>
      <ReadingProgress targetId="isi-tulisan" />
      <article aria-labelledby="judul-tulisan">
        <header className="relative bg-ivory pb-14 pt-[calc(var(--header-h)+4rem)] md:pb-20 md:pt-[calc(var(--header-h)+6rem)]">
          <div className="container-x">
            <nav aria-label="Remah roti" className="text-sm text-ink-soft">
              <Link href="/tulisan" className="link-underline">
                Tulisan
              </Link>
              {category && (
                <>
                  <span aria-hidden className="mx-2 text-gold">
                    /
                  </span>
                  <Link href={`/tulisan?kategori=${category.slug}`} className="link-underline">
                    {category.name}
                  </Link>
                </>
              )}
            </nav>
            <h1
              id="judul-tulisan"
              className="mt-8 max-w-4xl font-serif text-[clamp(2.3rem,1.5rem+3.6vw,4.8rem)] leading-[1.04] tracking-[-0.01em] text-navy-deep"
            >
              {post.title}
            </h1>
            {post.excerpt && (
              <p className="mt-6 max-w-2xl font-serif text-xl italic leading-relaxed text-ink-soft md:text-2xl">
                {post.excerpt}
              </p>
            )}
            <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-line pt-6 text-sm text-ink-soft">
              {author && (
                <p>
                  Oleh{' '}
                  <Link href={`/penulis/${author.slug}`} className="font-semibold text-navy underline decoration-gold underline-offset-4">
                    {author.name}
                  </Link>
                </p>
              )}
              {published && (
                <p>
                  <time dateTime={post.publishedAt ?? undefined}>{published}</time>
                </p>
              )}
              {readingTime && <p>{readingTime}</p>}
            </div>
          </div>
        </header>

        {cover && (
          <figure className="bg-ivory">
            <div className="container-x">
              <div className="relative aspect-[16/9] overflow-hidden rounded-sm">
                <CmsImage media={cover} size="wide" fill preload sizes="(min-width: 1280px) 72rem, 100vw" className="object-cover" />
              </div>
              {(cover.caption || cover.credit) && (
                <figcaption className="mt-3 text-xs text-ink-soft">
                  {cover.caption}
                  {cover.caption && cover.credit ? ' — ' : ''}
                  {cover.credit}
                </figcaption>
              )}
            </div>
          </figure>
        )}

        <div className="bg-paper py-14 md:py-20">
          <div className="container-x grid gap-12 lg:grid-cols-12">
            <aside className="lg:col-span-3">
              <TableOfContents items={toc} variant="sidebar" />
            </aside>
            <div id="isi-tulisan" className="min-w-0 lg:col-span-8">
              <TableOfContents items={toc} variant="inline" />
              <RichText data={post.content} />

              {tags.length > 0 && (
                <ul aria-label="Tag" className="mt-14 flex flex-wrap gap-2">
                  {tags.map((tag) => (
                    <li key={tag.id} className="rounded-full border border-line px-3 py-1 text-xs text-ink-soft">
                      #{tag.name}
                    </li>
                  ))}
                </ul>
              )}

              <div className="no-print mt-12 border-t border-line pt-8">
                <ShareActions title={post.title} url={url} />
              </div>

              {author && (
                <aside aria-label="Tentang penulis" className="mt-14 rounded-sm bg-ivory p-7 md:p-9">
                  <div className="flex items-start gap-5">
                    {author.avatar && typeof author.avatar === 'object' && (
                      <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-full">
                        <CmsImage media={author.avatar} size="thumbnail" fill sizes="64px" className="object-cover" />
                      </div>
                    )}
                    <div>
                      <p className="eyebrow text-gold-deep">Penulis</p>
                      <p className="mt-2 font-serif text-2xl text-navy-deep">{author.name}</p>
                      {author.roleOrFocus && <p className="text-sm text-ink-soft">{author.roleOrFocus}</p>}
                      {author.bio && <p className="mt-3 leading-relaxed text-ink-soft">{author.bio}</p>}
                      <Link href={`/penulis/${author.slug}`} className="mt-4 inline-block text-sm font-semibold text-navy underline decoration-gold underline-offset-4">
                        Tulisan lain dari {author.name}
                      </Link>
                    </div>
                  </div>
                </aside>
              )}
            </div>
          </div>
        </div>
      </article>

      {related.length > 0 && (
        <section aria-labelledby="terkait" className="no-print bg-ivory py-20 md:py-24">
          <div className="container-x">
            <h2 id="terkait" className="eyebrow text-gold-deep">
              Bacaan lainnya
            </h2>
            <div className="mt-10 grid gap-x-10 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((p) => (
                <PostCard key={p.id} post={p} />
              ))}
            </div>
          </div>
        </section>
      )}

      {isPreview && <PreviewBanner path={`/tulisan/${post.slug}`} />}

      {!isPreview && (
        <JsonLd
          data={{
            '@context': 'https://schema.org',
            '@type': 'BlogPosting',
            headline: post.title,
            description: post.excerpt || undefined,
            url,
            mainEntityOfPage: url,
            datePublished: post.publishedAt || undefined,
            dateModified: post.updatedAt,
            inLanguage: 'id-ID',
            image: cover?.url ? [cover.url.startsWith('http') ? cover.url : absoluteUrl(cover.url)] : undefined,
            author: author
              ? { '@type': 'Person', name: author.name, url: absoluteUrl(`/penulis/${author.slug}`) }
              : undefined,
            publisher: {
              '@type': 'Organization',
              name: SITE_NAME,
              logo: { '@type': 'ImageObject', url: absoluteUrl('/icons/icon-512.png') },
            },
          }}
        />
      )}
    </>
  )
}
