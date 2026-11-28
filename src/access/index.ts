import type { Access, FieldAccess, Where } from 'payload'

export type Role = 'admin' | 'editor' | 'author'

/** Bentuk minimum user internal yang dibutuhkan untuk keputusan akses. */
export type InternalUser = {
  id: number | string
  collection?: string
  role?: Role | null
  active?: boolean | null
  authorProfile?: number | string | { id: number | string } | null
}

const asUser = (user: unknown): InternalUser | null => {
  if (!user || typeof user !== 'object') return null
  const candidate = user as InternalUser
  if (candidate.collection && candidate.collection !== 'users') return null
  return candidate
}

/** User internal yang aktif (akun yang dinonaktifkan tidak dihitung). */
export function isActiveUser(user: unknown): user is InternalUser {
  const u = asUser(user)
  return Boolean(u && u.active !== false)
}

export function hasRole(user: unknown, ...roles: Role[]): boolean {
  const u = asUser(user)
  return Boolean(u && u.active !== false && u.role && roles.includes(u.role))
}

export function authorIdOf(user: unknown): number | string | null {
  const u = asUser(user)
  const profile = u?.authorProfile
  if (profile === null || profile === undefined) return null
  return typeof profile === 'object' ? profile.id : profile
}

export const anyone: Access = () => true
export const admins: Access = ({ req }) => hasRole(req.user, 'admin')
export const adminsOrEditors: Access = ({ req }) => hasRole(req.user, 'admin', 'editor')
export const internalUsers: Access = ({ req }) => isActiveUser(req.user)

export const adminFieldOnly: FieldAccess = ({ req }) => hasRole(req.user, 'admin')
export const internalFieldOnly: FieldAccess = ({ req }) => isActiveUser(req.user)

const PUBLISHED: Where = { _status: { equals: 'published' } }

/** Publik hanya membaca konten terbit; user internal membaca semuanya. */
export const publishedOrInternal: Access = ({ req }) =>
  isActiveUser(req.user) ? true : PUBLISHED

/**
 * Tulisan:
 * - Admin/Editor: semua.
 * - Author: tulisan terbit + tulisannya sendiri (termasuk draft).
 * - Publik: hanya yang terbit.
 */
export const readPosts: Access = ({ req }) => {
  if (hasRole(req.user, 'admin', 'editor')) return true
  if (hasRole(req.user, 'author')) {
    const authorId = authorIdOf(req.user)
    return authorId ? { or: [PUBLISHED, { author: { equals: authorId } }] } : PUBLISHED
  }
  return PUBLISHED
}

/** Author hanya dapat mengubah tulisannya sendiri. */
export const updatePosts: Access = ({ req }) => {
  if (hasRole(req.user, 'admin', 'editor')) return true
  if (hasRole(req.user, 'author')) {
    const authorId = authorIdOf(req.user)
    return authorId ? { author: { equals: authorId } } : false
  }
  return false
}

/** Author hanya dapat menghapus draft miliknya yang belum pernah terbit. */
export const deletePosts: Access = ({ req }) => {
  if (hasRole(req.user, 'admin', 'editor')) return true
  if (hasRole(req.user, 'author')) {
    const authorId = authorIdOf(req.user)
    if (!authorId) return false
    const own: Where = { author: { equals: authorId } }
    const draftOnly: Where = { _status: { equals: 'draft' } }
    return { and: [own, draftOnly] }
  }
  return false
}
