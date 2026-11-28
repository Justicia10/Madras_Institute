import Link from 'next/link'

import { CmsImage } from '@/components/ui/CmsImage'
import { formatDate, formatReadingTime } from '@/lib/format'
import type { Post } from '@/payload-types'

type PostLike = Pick<Post, 'id' | 'title' | 'slug' | 'excerpt' | 'publishedAt' | 'readingTime'> & {
  author?: Post['author']
  category?: Post['category']
  coverImage?: Post['coverImage']
}

const authorName = (post: PostLike) => (post.author && typeof post.author === 'object' ? post.author.name : null)
const categoryName = (post: PostLike) =>
  post.category && typeof post.category === 'object' ? post.category.name : null

export function PostMeta({ post, tone = 'light' }: { post: PostLike; tone?: 'light' | 'dark' }) {
  const author = authorName(post)
  const parts = [author, formatDate(post.publishedAt), formatReadingTime(post.readingTime)].filter(Boolean)
  return (
    <p className={`text-[0.8rem] tracking-wide ${tone === 'dark' ? 'text-ivory/60' : 'text-ink-soft'}`}>
      {parts.map((p, i) => (
        <span key={i}>
          {i > 0 && <span aria-hidden className="mx-2 text-gold">·</span>}
          {p}
        </span>
      ))}
    </p>
  )
}

/** Tulisan sorotan: tipografi besar, gambar lebar. */
export function FeaturePostCard({ post, headingLevel = 'h2' }: { post: PostLike; headingLevel?: 'h2' | 'h3' }) {
  const H = headingLevel
  const category = categoryName(post)
  const hasCover = post.coverImage && typeof post.coverImage === 'object'
  return (
    <article className="group relative grid gap-8 lg:grid-cols-12 lg:items-end">
      {hasCover && (
        <div data-reveal="image" className="relative aspect-[16/10] overflow-hidden rounded-sm bg-ivory lg:col-span-7">
          <CmsImage
            media={post.coverImage}
            size="wide"
            fill
            sizes="(min-width: 1024px) 58vw, 100vw"
            className="object-cover transition-transform duration-[1.6s] ease-[var(--ease-cinematic)] group-hover:scale-[1.03]"
          />
        </div>
      )}
      <div className={hasCover ? 'lg:col-span-5 lg:pb-4' : 'lg:col-span-9'}>
        <p className="eyebrow text-gold-deep">{category ? `Sorotan · ${category}` : 'Sorotan'}</p>
        <H className="mt-4 font-serif text-[clamp(1.9rem,1.3rem+2.4vw,3.2rem)] leading-[1.08] text-navy-deep">
          <Link href={`/tulisan/${post.slug}`} className="after:absolute after:inset-0">
            {post.title}
          </Link>
        </H>
        {post.excerpt && <p className="mt-5 max-w-xl text-[1.05rem] leading-relaxed text-ink-soft">{post.excerpt}</p>}
        <div className="mt-6">
          <PostMeta post={post} />
        </div>
      </div>
    </article>
  )
}

/** Kartu standar untuk grid. */
export function PostCard({ post, headingLevel = 'h3' }: { post: PostLike; headingLevel?: 'h2' | 'h3' }) {
  const H = headingLevel
  const category = categoryName(post)
  const hasCover = post.coverImage && typeof post.coverImage === 'object'
  return (
    <article data-reveal className="group relative flex flex-col">
      {hasCover ? (
        <div className="relative mb-5 aspect-[4/3] overflow-hidden rounded-sm bg-ivory">
          <CmsImage
            media={post.coverImage}
            size="card"
            fill
            sizes="(min-width: 1024px) 26rem, (min-width: 640px) 45vw, 100vw"
            className="object-cover transition-transform duration-[1.4s] ease-[var(--ease-cinematic)] group-hover:scale-[1.04]"
          />
        </div>
      ) : (
        <div aria-hidden className="mb-5 h-px w-12 bg-gold" />
      )}
      {category && <p className="text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-gold-deep">{category}</p>}
      <H className="mt-2 font-serif text-[1.55rem] leading-snug text-navy-deep">
        <Link href={`/tulisan/${post.slug}`} className="after:absolute after:inset-0 group-hover:underline group-hover:decoration-gold group-hover:decoration-1 group-hover:underline-offset-4">
          {post.title}
        </Link>
      </H>
      {post.excerpt && <p className="mt-3 line-clamp-3 leading-relaxed text-ink-soft">{post.excerpt}</p>}
      <div className="mt-4">
        <PostMeta post={post} />
      </div>
    </article>
  )
}

/** Baris ringkas untuk daftar tambahan. */
export function CompactPostItem({ post, index }: { post: PostLike; index?: number }) {
  return (
    <article data-reveal className="group relative grid grid-cols-[auto_1fr] gap-5 border-t border-line py-6">
      <span aria-hidden className="font-serif text-2xl text-gold">
        {typeof index === 'number' ? String(index + 1).padStart(2, '0') : '—'}
      </span>
      <div>
        <h3 className="font-serif text-xl leading-snug text-navy-deep">
          <Link href={`/tulisan/${post.slug}`} className="after:absolute after:inset-0 group-hover:underline group-hover:decoration-gold group-hover:underline-offset-4">
            {post.title}
          </Link>
        </h3>
        <div className="mt-2">
          <PostMeta post={post} />
        </div>
      </div>
    </article>
  )
}
