import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { Reveal } from '@/components/animation/Reveal'
import { PostCard } from '@/components/editorial/PostCard'
import { CmsImage } from '@/components/ui/CmsImage'
import { EmptyState, PageHero } from '@/components/ui/primitives'
import { getAuthorBySlug, getPostsByAuthor } from '@/lib/queries'
import { sanitizeHref } from '@/lib/urls'

export const revalidate = 300

type Params = Promise<{ slug: string }>

export async function generateStaticParams() {
  return []
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params
  const author = await getAuthorBySlug(slug)
  if (!author) return { title: 'Penulis tidak ditemukan' }
  return {
    title: author.name,
    description: author.bio || `Tulisan ${author.name} di Madras Writings.`,
    alternates: { canonical: `/penulis/${author.slug}` },
  }
}

export default async function AuthorPage({ params }: { params: Params }) {
  const { slug } = await params
  const author = await getAuthorBySlug(slug)
  if (!author) notFound()
  const posts = await getPostsByAuthor(author.id, undefined, 60)
  const links = (author.socialLinks ?? [])
    .map((l) => ({ ...l, href: sanitizeHref(l.url) }))
    .filter((l): l is typeof l & { href: string } => Boolean(l.href))

  return (
    <>
      <PageHero eyebrow="Penulis" title={author.name} lead={author.roleOrFocus || undefined}>
        <div className="mt-10 flex flex-col gap-8 md:flex-row md:items-start">
          {author.avatar && typeof author.avatar === 'object' && (
            <div className="relative h-28 w-28 shrink-0 overflow-hidden rounded-full border border-white/15">
              <CmsImage media={author.avatar} size="thumbnail" fill sizes="112px" className="object-cover" />
            </div>
          )}
          <div className="max-w-2xl">
            {author.bio && <p className="leading-relaxed text-ivory/75">{author.bio}</p>}
            {links.length > 0 && (
              <ul className="mt-5 flex flex-wrap gap-4 text-sm">
                {links.map((l) => (
                  <li key={l.id ?? l.href}>
                    <a href={l.href} target="_blank" rel="noopener noreferrer" className="link-underline text-gold-soft">
                      {l.label}
                      <span className="sr-only"> (membuka tab baru)</span>
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </PageHero>
      <section aria-label={`Tulisan ${author.name}`} className="bg-paper py-20 md:py-24">
        <div className="container-x">
          {posts.docs.length > 0 ? (
            <Reveal className="grid gap-x-10 gap-y-16 sm:grid-cols-2 lg:grid-cols-3">
              {posts.docs.map((post) => (
                <PostCard key={post.id} post={post} headingLevel="h2" />
              ))}
            </Reveal>
          ) : (
            <EmptyState title="Belum ada tulisan yang terbit." action={{ href: '/tulisan', label: 'Jelajahi tulisan lain' }} />
          )}
        </div>
      </section>
    </>
  )
}
