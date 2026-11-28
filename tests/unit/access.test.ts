import type { PayloadRequest } from 'payload'
import { describe, expect, it } from 'vitest'

import { deletePosts, hasRole, publishedOrInternal, readPosts, updatePosts } from '@/access'

const req = (user: unknown) => ({ req: { user } as unknown as PayloadRequest })
const admin = { id: 1, collection: 'users', role: 'admin', active: true }
const editor = { id: 2, collection: 'users', role: 'editor', active: true }
const author = { id: 3, collection: 'users', role: 'author', active: true, authorProfile: 10 }
const authorNoProfile = { id: 4, collection: 'users', role: 'author', active: true }
const inactiveAdmin = { id: 5, collection: 'users', role: 'admin', active: false }

describe('access control', () => {
  it('publik hanya membaca konten terbit', () => {
    expect(readPosts(req(null) as never)).toEqual({ _status: { equals: 'published' } })
    expect(publishedOrInternal(req(null) as never)).toEqual({ _status: { equals: 'published' } })
  })

  it('akun nonaktif diperlakukan seperti publik', () => {
    expect(hasRole(inactiveAdmin, 'admin')).toBe(false)
    expect(readPosts(req(inactiveAdmin) as never)).toEqual({ _status: { equals: 'published' } })
    expect(updatePosts(req(inactiveAdmin) as never)).toBe(false)
  })

  it('admin & editor mengelola semua tulisan', () => {
    expect(readPosts(req(admin) as never)).toBe(true)
    expect(updatePosts(req(editor) as never)).toBe(true)
    expect(deletePosts(req(editor) as never)).toBe(true)
  })

  it('penulis hanya mengubah tulisannya sendiri', () => {
    expect(updatePosts(req(author) as never)).toEqual({ author: { equals: 10 } })
    expect(readPosts(req(author) as never)).toEqual({
      or: [{ _status: { equals: 'published' } }, { author: { equals: 10 } }],
    })
    expect(deletePosts(req(author) as never)).toEqual({
      and: [{ author: { equals: 10 } }, { _status: { equals: 'draft' } }],
    })
  })

  it('penulis tanpa profil tidak dapat mengubah apa pun', () => {
    expect(updatePosts(req(authorNoProfile) as never)).toBe(false)
    expect(deletePosts(req(authorNoProfile) as never)).toBe(false)
  })
})
