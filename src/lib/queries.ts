import 'server-only'

import { draftMode, headers } from 'next/headers'
import type { Where } from 'payload'
import { cache } from 'react'

import type { Author, Category, Event, Page, Post, Program, SiteSetting } from '@/payload-types'

import { getPayloadClient } from './payload'

export const POSTS_PER_PAGE = 9

const PUBLISHED: Where = { _status: { equals: 'published' } }

/**
 * Bila draft mode aktif, kembalikan user CMS yang sedang login (diverifikasi
 * ulang dari cookie). Cookie draft mode saja TIDAK memberi akses ke draft.
 */
export const getPreviewUser = cache(async () => {
  const { isEnabled } = await draftMode()
  if (!isEnabled) return null
  const payload = await getPayloadClient()
  const { user } = await payload.auth({ headers: await headers() })
  if (!user || (user as { active?: boolean }).active === false) return null
  return user
})

export type PostListParams = {
  page?: number
  category?: string
  author?: string
  q?: string
  excludeId?: number
}

export async function getPosts({ page = 1, category, author, q, excludeId }: PostListParams = {}) {
  const payload = await getPayloadClient()
  const and: Where[] = [PUBLISHED]
  if (category) and.push({ 'category.slug': { equals: category } })
  if (author) and.push({ 'author.slug': { equals: author } })
  if (excludeId) and.push({ id: { not_equals: excludeId } })
  const query = q?.trim().slice(0, 100)
  if (query) {
    and.push({
      or: [
        { title: { like: query } },
        { excerpt: { like: query } },
        { plainText: { like: query } },
      ],
    })
  }
  return payload.find({
    collection: 'posts',
    where: { and },
    sort: '-publishedAt',
    page: Math.max(1, page),
    limit: POSTS_PER_PAGE,
    depth: 1,
    overrideAccess: false,
    select: {
      title: true,
      slug: true,
      excerpt: true,
      coverImage: true,
      author: true,
      category: true,
      publishedAt: true,
      readingTime: true,
      featured: true,
    },
  })
}

export const getLatestPosts = cache(async (limit = 4) => {
  const payload = await getPayloadClient()
  const result = await payload.find({
    collection: 'posts',
    where: PUBLISHED,
    sort: '-publishedAt',
    limit,
    depth: 1,
    overrideAccess: false,
  })
  return result.docs
})

export const getFeaturedPost = cache(async () => {
  const payload = await getPayloadClient()
  const result = await payload.find({
    collection: 'posts',
    where: { and: [PUBLISHED, { featured: { equals: true } }] },
    sort: '-publishedAt',
    limit: 1,
    depth: 1,
    overrideAccess: false,
  })
  return result.docs[0] ?? null
})

export const getPostBySlug = cache(async (slug: string) => {
  const payload = await getPayloadClient()
  const previewUser = await getPreviewUser()
  const result = await payload.find({
    collection: 'posts',
    where: previewUser ? { slug: { equals: slug } } : { and: [PUBLISHED, { slug: { equals: slug } }] },
    draft: Boolean(previewUser),
    limit: 1,
    depth: 2,
    overrideAccess: false,
    user: previewUser ?? undefined,
  })
  return { post: result.docs[0] ?? null, isPreview: Boolean(previewUser) }
})

/** Cari tulisan terbit yang dulu memakai slug ini (untuk redirect permanen). */
export async function getPostByPreviousSlug(slug: string) {
  const payload = await getPayloadClient()
  const result = await payload.find({
    collection: 'posts',
    where: { and: [PUBLISHED, { 'previousSlugs.slug': { equals: slug } }] },
    limit: 1,
    depth: 0,
    overrideAccess: false,
    select: { slug: true },
  })
  return result.docs[0] ?? null
}

export async function getRelatedPosts(post: Post, limit = 3): Promise<Post[]> {
  const payload = await getPayloadClient()
  const categoryId = typeof post.category === 'object' ? post.category?.id : post.category
  const authorId = typeof post.author === 'object' ? post.author?.id : post.author
  const notSelf: Where = { id: { not_equals: post.id } }
  const results: Post[] = []

  const pick = async (where: Where) => {
    if (results.length >= limit) return
    const found = await payload.find({
      collection: 'posts',
      where: { and: [PUBLISHED, notSelf, ...(results.length ? [{ id: { not_in: results.map((r) => r.id) } }] : []), where] },
      sort: '-publishedAt',
      limit: limit - results.length,
      depth: 1,
      overrideAccess: false,
    })
    results.push(...found.docs)
  }

  if (categoryId) await pick({ category: { equals: categoryId } })
  if (authorId) await pick({ author: { equals: authorId } })
  await pick({})
  return results
}

export async function getPostsByAuthor(authorId: number, excludeId?: number, limit = 3) {
  const payload = await getPayloadClient()
  const and: Where[] = [PUBLISHED, { author: { equals: authorId } }]
  if (excludeId) and.push({ id: { not_equals: excludeId } })
  const result = await payload.find({
    collection: 'posts',
    where: { and },
    sort: '-publishedAt',
    limit,
    depth: 1,
    overrideAccess: false,
  })
  return result
}

/** Kategori & penulis yang benar-benar memiliki tulisan terbit (untuk filter). */
export const getWritingFacets = cache(async () => {
  const payload = await getPayloadClient()
  const posts = await payload.find({
    collection: 'posts',
    where: PUBLISHED,
    limit: 1000,
    depth: 1,
    pagination: false,
    overrideAccess: false,
    select: { category: true, author: true },
  })
  const categories = new Map<number, Category>()
  const authors = new Map<number, Author>()
  for (const doc of posts.docs) {
    if (doc.category && typeof doc.category === 'object') categories.set(doc.category.id, doc.category)
    if (doc.author && typeof doc.author === 'object') authors.set(doc.author.id, doc.author)
  }
  const byName = <T extends { name: string }>(a: T, b: T) => a.name.localeCompare(b.name, 'id')
  return {
    categories: Array.from(categories.values()).sort(byName),
    authors: Array.from(authors.values()).sort(byName),
    total: posts.docs.length,
  }
})

export const getAuthorBySlug = cache(async (slug: string): Promise<Author | null> => {
  const payload = await getPayloadClient()
  const result = await payload.find({
    collection: 'authors',
    where: { slug: { equals: slug } },
    limit: 1,
    depth: 1,
    overrideAccess: false,
  })
  return result.docs[0] ?? null
})

export const getPrograms = cache(async (): Promise<Program[]> => {
  const payload = await getPayloadClient()
  const result = await payload.find({
    collection: 'programs',
    where: PUBLISHED,
    sort: 'order',
    limit: 20,
    depth: 1,
    overrideAccess: false,
  })
  return result.docs
})

export const getEvents = cache(async (): Promise<Event[]> => {
  const payload = await getPayloadClient()
  const result = await payload.find({
    collection: 'events',
    where: PUBLISHED,
    sort: '-startsAt',
    limit: 100,
    depth: 1,
    overrideAccess: false,
  })
  return result.docs
})

export const hasPublishedEvents = cache(async (): Promise<boolean> => {
  const payload = await getPayloadClient()
  const { totalDocs } = await payload.count({
    collection: 'events',
    where: PUBLISHED,
    overrideAccess: false,
  })
  return totalDocs > 0
})

export const getEventBySlug = cache(async (slug: string) => {
  const payload = await getPayloadClient()
  const previewUser = await getPreviewUser()
  const result = await payload.find({
    collection: 'events',
    where: previewUser ? { slug: { equals: slug } } : { and: [PUBLISHED, { slug: { equals: slug } }] },
    draft: Boolean(previewUser),
    limit: 1,
    depth: 1,
    overrideAccess: false,
    user: previewUser ?? undefined,
  })
  return { event: result.docs[0] ?? null, isPreview: Boolean(previewUser) }
})

export const getPageBySlug = cache(async (slug: string) => {
  const payload = await getPayloadClient()
  const previewUser = await getPreviewUser()
  const result = await payload.find({
    collection: 'pages',
    where: previewUser ? { slug: { equals: slug } } : { and: [PUBLISHED, { slug: { equals: slug } }] },
    draft: Boolean(previewUser),
    limit: 1,
    depth: 1,
    overrideAccess: false,
    user: previewUser ?? undefined,
  })
  return { page: (result.docs[0] as Page | undefined) ?? null, isPreview: Boolean(previewUser) }
})

/** Mengecek halaman terbit tanpa membaca draft mode (aman untuk halaman statis). */
export const publishedPageExists = cache(async (slug: string): Promise<boolean> => {
  const payload = await getPayloadClient()
  const { totalDocs } = await payload.count({
    collection: 'pages',
    where: { and: [PUBLISHED, { slug: { equals: slug } }] },
    overrideAccess: false,
  })
  return totalDocs > 0
})

export const getSiteSettings = cache(async (): Promise<SiteSetting> => {
  const payload = await getPayloadClient()
  return payload.findGlobal({ slug: 'site-settings', depth: 1, overrideAccess: false })
})

export function hasContactChannels(settings: SiteSetting | null | undefined): boolean {
  return Boolean(settings?.contactEmail || (settings?.socialLinks && settings.socialLinks.length > 0))
}
