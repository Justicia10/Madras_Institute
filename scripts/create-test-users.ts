/**
 * Membuat akun UJI untuk mencoba CMS secara lokal: Admin, Editor, Penulis.
 * Kata sandi acak ditulis ke .local/akun-uji.md (diabaikan git).
 *
 * HANYA untuk database lokal — skrip menolak berjalan pada host selain localhost.
 * Jalankan ulang untuk mengatur ulang kata sandi.
 *
 *   pnpm users:test
 */
import 'dotenv/config'

import { randomBytes } from 'node:crypto'
import { mkdirSync, writeFileSync } from 'node:fs'
import path from 'node:path'

import config from '@payload-config'
import { getPayload } from 'payload'

const dbUrl = process.env.DATABASE_URL || ''
const host = (() => {
  try {
    return new URL(dbUrl).hostname
  } catch {
    return ''
  }
})()
if (!['localhost', '127.0.0.1', '::1'].includes(host)) {
  console.error('Akun uji hanya boleh dibuat di database lokal (localhost). Dibatalkan.')
  process.exit(1)
}

const ACCOUNTS = [
  { key: 'admin', label: 'Admin', email: 'admin@madras.test', name: 'Admin Uji', role: 'admin' as const },
  { key: 'editor', label: 'Editor', email: 'editor@madras.test', name: 'Editor Uji', role: 'editor' as const },
  { key: 'author', label: 'Penulis', email: 'penulis@madras.test', name: 'Penulis Uji', role: 'author' as const },
]

const newPassword = () => `madras-${randomBytes(6).toString('hex')}`

async function main() {
  const payload = await getPayload({ config })
  const context = { disableRevalidate: true }

  // Profil penulis contoh untuk akun Penulis (byline publik di database lokal).
  const existingProfile = await payload.find({ collection: 'authors', where: { slug: { equals: 'penulis-uji' } }, limit: 1 })
  const profile =
    existingProfile.docs[0] ??
    (await payload.create({
      collection: 'authors',
      data: { name: 'Penulis Uji', slug: 'penulis-uji', roleOrFocus: 'Akun uji lokal' },
      context,
    }))

  const rows: string[] = []
  for (const account of ACCOUNTS) {
    const password = newPassword()
    const found = await payload.find({ collection: 'users', where: { email: { equals: account.email } }, limit: 1 })
    const data = {
      name: account.name,
      role: account.role,
      active: true,
      password,
      ...(account.role === 'author' ? { authorProfile: profile.id } : {}),
    }
    if (found.docs[0]) {
      await payload.update({ collection: 'users', id: found.docs[0].id, data, context })
    } else {
      await payload.create({ collection: 'users', data: { ...data, email: account.email }, context })
    }
    rows.push(`| ${account.label} | \`${account.email}\` | \`${password}\` |`)
  }

  const file = path.resolve('.local', 'akun-uji.md')
  mkdirSync(path.dirname(file), { recursive: true })
  writeFileSync(
    file,
    [
      '# Akun uji CMS (lokal saja)',
      '',
      'Login di http://localhost:3000/admin — jangan dipakai di production.',
      'Jalankan `corepack pnpm users:test` untuk membuat kata sandi baru.',
      '',
      '| Peran | Email | Kata sandi |',
      '|---|---|---|',
      ...rows,
      '',
    ].join('\n'),
  )
  payload.logger.info(`[users:test] ${ACCOUNTS.length} akun uji siap. Detail: ${file}`)
  process.exit(0)
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
