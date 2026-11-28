import config from '@payload-config'
import { getPayload, type Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { textToLexical } from '@/lib/lexical-builder'
import type { User } from '@/payload-types'

let payload: Payload
let admin: User
let editor: User
let author: User
let otherAuthor: User
let authorProfileId: number
let otherProfileId: number
const context = { disableRevalidate: true }
const password = 'kata-sandi-uji-integrasi-123'

const content = textToLexical(
  Array.from({ length: 450 }, (_, i) => `kata${i}`).join(' ') + '\n\n## Bagian\n\nPenutup tulisan uji.',
)

async function wipe() {
  for (const collection of ['posts', 'authors', 'categories', 'tags', 'users'] as const) {
    await payload.delete({ collection, where: { id: { exists: true } }, overrideAccess: true, context })
  }
}

beforeAll(async () => {
  payload = await getPayload({ config })
  await wipe()
})

afterAll(async () => {
  await wipe()
})

describe('akun & peran', () => {
  it('pengguna pertama otomatis menjadi Admin aktif', async () => {
    admin = (await payload.create({
      collection: 'users',
      data: { email: 'admin@madras.test', password, name: 'Admin Uji', role: 'author' },
      overrideAccess: true,
      context,
    })) as User
    expect(admin.role).toBe('admin')
    expect(admin.active).toBe(true)
  })

  it('publik tidak dapat mendaftar akun', async () => {
    await expect(
      payload.create({
        collection: 'users',
        data: { email: 'publik@madras.test', password, name: 'Publik', role: 'admin' },
        overrideAccess: false,
      }),
    ).rejects.toThrow()
  })

  it('admin membuat editor & penulis, serta menautkan profil penulis', async () => {
    editor = (await payload.create({
      collection: 'users',
      data: { email: 'editor@madras.test', password, name: 'Editor Uji', role: 'editor' },
      user: admin,
      overrideAccess: false,
      context,
    })) as User
    const profile = await payload.create({ collection: 'authors', data: { name: 'Penulis Uji', slug: '' }, user: editor, overrideAccess: false, context })
    const other = await payload.create({ collection: 'authors', data: { name: 'Penulis Lain', slug: '' }, user: editor, overrideAccess: false, context })
    authorProfileId = profile.id
    otherProfileId = other.id
    expect(profile.slug).toBe('penulis-uji')

    author = (await payload.create({
      collection: 'users',
      data: { email: 'penulis@madras.test', password, name: 'Penulis Uji', role: 'author', authorProfile: authorProfileId },
      user: admin,
      overrideAccess: false,
      context,
    })) as User
    otherAuthor = (await payload.create({
      collection: 'users',
      data: { email: 'penulis2@madras.test', password, name: 'Penulis Lain', role: 'author', authorProfile: otherProfileId },
      user: admin,
      overrideAccess: false,
      context,
    })) as User
    expect(author.role).toBe('author')
  })

  it('penulis tidak dapat menaikkan perannya sendiri', async () => {
    const updated = await payload.update({
      collection: 'users',
      id: author.id,
      data: { role: 'admin' },
      user: author,
      overrideAccess: false,
      context,
    })
    expect(updated.role).toBe('author')
  })

  it('akun nonaktif tidak dapat login', async () => {
    const inactive = await payload.create({
      collection: 'users',
      data: { email: 'nonaktif@madras.test', password, name: 'Nonaktif', role: 'editor', active: false },
      user: admin,
      overrideAccess: false,
      context,
    })
    expect(inactive.active).toBe(false)
    await expect(
      payload.login({ collection: 'users', data: { email: 'nonaktif@madras.test', password } }),
    ).rejects.toThrow()
    const ok = await payload.login({ collection: 'users', data: { email: 'editor@madras.test', password } })
    expect(ok.token).toBeTruthy()
  })
})

describe('alur tulisan', () => {
  let draftId: number
  let publishedId: number

  it('penulis menyimpan draft; byline dipaksa ke profilnya sendiri', async () => {
    const draft = await payload.create({
      collection: 'posts',
      data: { title: 'Draft Rahasia Penulis', content: content as never, author: otherProfileId, _status: 'draft', slug: '' },
      draft: true,
      user: author,
      overrideAccess: false,
      context,
    })
    draftId = draft.id
    const authorId = typeof draft.author === 'object' ? draft.author.id : draft.author
    expect(authorId).toBe(authorProfileId)
    expect(draft.slug).toBe('draft-rahasia-penulis')
    expect(draft.readingTime).toBeGreaterThanOrEqual(2)
  })

  it('penulis tidak dapat menerbitkan langsung', async () => {
    await expect(
      payload.create({
        collection: 'posts',
        data: { title: 'Coba Terbit', content: content as never, author: authorProfileId, _status: 'published', slug: '' },
        user: author,
        overrideAccess: false,
        context,
      }),
    ).rejects.toThrow(/tidak dapat menerbitkan/i)
  })

  it('penulis lain tidak dapat mengubah tulisan milik orang lain', async () => {
    await expect(
      payload.update({
        collection: 'posts',
        id: draftId,
        data: { title: 'Dibajak' },
        user: otherAuthor,
        overrideAccess: false,
        context,
      }),
    ).rejects.toThrow()
  })

  it('editor menerbitkan; publishedAt & teks pencarian terisi', async () => {
    const published = await payload.update({
      collection: 'posts',
      id: draftId,
      data: { _status: 'published' },
      user: editor,
      overrideAccess: false,
      context,
    })
    publishedId = published.id
    expect(published._status).toBe('published')
    expect(published.publishedAt).toBeTruthy()
    expect(published.plainText).toContain('Penutup tulisan uji')
  })

  it('publik tidak dapat melihat draft', async () => {
    const hidden = await payload.create({
      collection: 'posts',
      data: { title: 'Draft Tersembunyi', content: content as never, author: authorProfileId, _status: 'draft', slug: '' },
      draft: true,
      user: editor,
      overrideAccess: false,
      context,
    })
    const publicList = await payload.find({ collection: 'posts', overrideAccess: false })
    const slugs = publicList.docs.map((d) => d.slug)
    expect(slugs).toContain('draft-rahasia-penulis')
    expect(slugs).not.toContain('draft-tersembunyi')
    await expect(payload.findByID({ collection: 'posts', id: hidden.id, overrideAccess: false })).rejects.toThrow()
    // Penulis lain pun tidak melihat draft orang lain.
    const asOther = await payload.find({ collection: 'posts', overrideAccess: false, user: otherAuthor })
    expect(asOther.docs.map((d) => d.slug)).not.toContain('draft-tersembunyi')
  })

  it('mengubah slug tulisan terbit menyimpan slug lama untuk redirect', async () => {
    const renamed = await payload.update({
      collection: 'posts',
      id: publishedId,
      data: { slug: 'judul-baru' },
      user: editor,
      overrideAccess: false,
      context,
    })
    expect(renamed.slug).toBe('judul-baru')
    expect(renamed.previousSlugs?.map((p) => p.slug)).toContain('draft-rahasia-penulis')
  })

  it('slug tidak valid ditolak', async () => {
    await expect(
      payload.update({ collection: 'posts', id: publishedId, data: { slug: 'Slug Dengan Spasi!' }, user: editor, overrideAccess: false, context }),
    ).resolves.toMatchObject({ slug: 'slug-dengan-spasi' })
  })
})
