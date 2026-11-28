import type { MetadataRoute } from 'next'

import { getPayloadClient } from '@/lib/payload'
import { absoluteUrl } from '@/lib/urls'

export const revalidate = 3600

const PUBLISHED = { _status: { equals: 'published' } } as const

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const entries: MetadataRoute.Sitemap = [
    { url: absoluteUrl('/'), changeFrequency: 'weekly', priority: 1 },
    { url: absoluteUrl('/tentang'), changeFrequency: 'monthly', priority: 0.8 },
    { url: absoluteUrl('/program'), changeFrequency: 'monthly', priority: 0.7 },
    { url: absoluteUrl('/tulisan'), changeFrequency: 'daily', priority: 0.9 },
  ]

  try {
    const payload = await getPayloadClient()
    const [posts, authors, pages, events, settings] = await Promise.all([
      payload.find({ collection: 'posts', where: PUBLISHED, limit: 5000, depth: 0, pagination: false, overrideAccess: false, select: { slug: true, updatedAt: true, author: true } }),
      payload.find({ collection: 'authors', limit: 500, depth: 0, pagination: false, overrideAccess: false, select: { slug: true, updatedAt: true } }),
      payload.find({ collection: 'pages', where: PUBLISHED, limit: 500, depth: 0, pagination: false, overrideAccess: false, select: { slug: true, updatedAt: true } }),
      payload.find({ collection: 'events', where: PUBLISHED, limit: 1000, depth: 0, pagination: false, overrideAccess: false, select: { slug: true, updatedAt: true } }),
      payload.findGlobal({ slug: 'site-settings', depth: 0, overrideAccess: false }),
    ])

    const authorsWithPosts = new Set(posts.docs.map((p) => (typeof p.author === 'object' ? p.author?.id : p.author)))

    for (const p of posts.docs) entries.push({ url: absoluteUrl(`/tulisan/${p.slug}`), lastModified: p.updatedAt, changeFrequency: 'monthly', priority: 0.8 })
    for (const a of authors.docs) if (authorsWithPosts.has(a.id)) entries.push({ url: absoluteUrl(`/penulis/${a.slug}`), lastModified: a.updatedAt, priority: 0.5 })
    for (const pg of pages.docs) entries.push({ url: absoluteUrl(`/${pg.slug}`), lastModified: pg.updatedAt, priority: 0.6 })
    if (events.docs.length > 0) {
      entries.push({ url: absoluteUrl('/kegiatan'), changeFrequency: 'weekly', priority: 0.6 })
      for (const e of events.docs) entries.push({ url: absoluteUrl(`/kegiatan/${e.slug}`), lastModified: e.updatedAt, priority: 0.5 })
    }
    if (settings.contactEmail || (settings.socialLinks?.length ?? 0) > 0) {
      entries.push({ url: absoluteUrl('/kontak'), priority: 0.4 })
    }
  } catch {
    // Database tidak tersedia: tetap kembalikan rute statis.
  }

  return entries
}
