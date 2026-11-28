import { randomBytes } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
import path from 'node:path'

import { CREDENTIALS_FILE, E2E, type Credentials } from './fixtures'

const password = () => `uji-${randomBytes(12).toString('hex')}`

/** Menyiapkan database e2e terpisah dan data uji (akun, penulis, tulisan). */
export default async function globalSetup() {
  const url = process.env.E2E_DATABASE_URL!
  if (/neon\.tech|prod/i.test(url)) throw new Error('E2E_DATABASE_URL tampak seperti database production.')

  // Pastikan database e2e ada (Postgres lokal).
  const { pathname, hostname, port } = new URL(url)
  try {
    execFileSync('psql', ['-h', hostname, '-p', port || '5432', '-U', 'postgres', '-c', `create database ${pathname.slice(1)}`], {
      stdio: 'ignore',
    })
  } catch {
    // sudah ada
  }

  process.env.DATABASE_URL = url
  const { getPayload } = await import('payload')
  const { default: config } = await import('../../src/payload.config')
  const { textToLexical } = await import('../../src/lib/lexical-builder')
  const payload = await getPayload({ config })
  const context = { disableRevalidate: true }

  for (const collection of ['posts', 'authors', 'categories', 'tags', 'media', 'users'] as const) {
    await payload.delete({ collection, where: { id: { exists: true } }, overrideAccess: true, context })
  }

  const creds: Omit<Credentials, 'otherDraftId'> = {
    admin: { email: `admin${E2E.emailDomain}`, password: password() },
    editor: { email: `editor${E2E.emailDomain}`, password: password() },
    author: { email: `penulis${E2E.emailDomain}`, password: password() },
    author2: { email: `penulis2${E2E.emailDomain}`, password: password() },
  }

  await payload.create({ collection: 'users', data: { ...creds.admin, name: 'Admin E2E', role: 'admin' }, context })
  await payload.create({ collection: 'users', data: { ...creds.editor, name: 'Editor E2E', role: 'editor' }, context })
  const profile = await payload.create({ collection: 'authors', data: { name: E2E.authorName, slug: E2E.authorSlug, bio: 'Profil uji otomatis.' }, context })
  const profile2 = await payload.create({ collection: 'authors', data: { name: 'Penulis E2E Dua', slug: 'penulis-e2e-dua' }, context })
  await payload.create({ collection: 'users', data: { ...creds.author, name: 'Penulis E2E', role: 'author', authorProfile: profile.id }, context })
  await payload.create({ collection: 'users', data: { ...creds.author2, name: 'Penulis E2E Dua', role: 'author', authorProfile: profile2.id }, context })
  const category = await payload.create({ collection: 'categories', data: { name: E2E.categoryName, slug: '' }, context })

  const body = textToLexical(
    `Paragraf pembuka tulisan uji.\n\n## Bagian pertama\n\n${'Isi panjang. '.repeat(120)}\n\n## Bagian kedua\n\nIsi kedua.\n\n## Bagian ketiga\n\nPenutup.`,
  )
  await payload.create({
    collection: 'posts',
    data: {
      title: E2E.publishedTitle,
      slug: E2E.publishedSlug,
      excerpt: 'Ringkasan tulisan uji.',
      content: body as never,
      author: profile.id,
      category: category.id,
      _status: 'published',
    },
    context,
  })
  await payload.create({
    collection: 'posts',
    data: { title: E2E.draftTitle, slug: E2E.draftSlug, content: body as never, author: profile.id, _status: 'draft' },
    draft: true,
    context,
  })
  const otherDraft = await payload.create({
    collection: 'posts',
    data: { title: 'Draft Penulis Lain', slug: E2E.otherDraftSlug, content: body as never, author: profile2.id, _status: 'draft' },
    draft: true,
    context,
  })

  mkdirSync(path.dirname(CREDENTIALS_FILE), { recursive: true })
  writeFileSync(CREDENTIALS_FILE, JSON.stringify({ ...creds, otherDraftId: otherDraft.id }, null, 2))
  await payload.destroy()
}
