import { readFileSync } from 'node:fs'
import path from 'node:path'

export const CREDENTIALS_FILE = path.resolve('test-results', '.e2e-credentials.json')

export const E2E = {
  publishedTitle: 'Tulisan Uji Terbit Madras',
  publishedSlug: 'tulisan-uji-terbit-madras',
  draftTitle: 'Draft Uji Rahasia Madras',
  draftSlug: 'draft-uji-rahasia-madras',
  otherDraftSlug: 'draft-penulis-lain-madras',
  categoryName: 'Esai Uji',
  authorName: 'Penulis E2E',
  authorSlug: 'penulis-e2e',
  emailDomain: '@madras.test',
}

export type Credentials = {
  admin: { email: string; password: string }
  editor: { email: string; password: string }
  author: { email: string; password: string }
  author2: { email: string; password: string }
  otherDraftId: number
}

/** Kredensial uji acak dibuat global-setup, disimpan di test-results (diabaikan git). */
export function readCredentials(): Credentials {
  return JSON.parse(readFileSync(CREDENTIALS_FILE, 'utf8')) as Credentials
}
