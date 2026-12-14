import { postgresAdapter } from '@payloadcms/db-postgres'
import { nodemailerAdapter } from '@payloadcms/email-nodemailer'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { vercelBlobStorage } from '@payloadcms/storage-vercel-blob'
import path from 'path'
import { buildConfig } from 'payload'
import { id } from 'payload/i18n/id'
import sharp from 'sharp'
import { fileURLToPath } from 'url'

import { Authors } from './collections/Authors'
import { Events } from './collections/Events'
import { Media } from './collections/Media'
import { Pages } from './collections/Pages'
import { Posts } from './collections/Posts'
import { Programs } from './collections/Programs'
import { Categories, Tags } from './collections/Taxonomies'
import { Users } from './collections/Users'
import { SiteSettings } from './globals/SiteSettings'
import { getAllowedOrigins, getSiteUrl } from './lib/urls'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

const secret = process.env.PAYLOAD_SECRET
if (!secret && process.env.NODE_ENV === 'production') {
  throw new Error('PAYLOAD_SECRET wajib diisi di environment production.')
}

/**
 * Email (reset kata sandi CMS) via SMTP — aktif hanya bila SMTP_HOST diisi.
 * Gmail: smtp.gmail.com:465 + App Password; Resend: smtp.resend.com:465 + API key.
 * Tanpa SMTP, Payload menulis email ke log (perilaku sebelumnya).
 */
const smtpPort = Number(process.env.SMTP_PORT || 465)
const email = process.env.SMTP_HOST
  ? nodemailerAdapter({
      defaultFromAddress: process.env.EMAIL_FROM_ADDRESS || process.env.SMTP_USER || '',
      defaultFromName: process.env.EMAIL_FROM_NAME || 'Madras Institute',
      transportOptions: {
        host: process.env.SMTP_HOST,
        port: smtpPort,
        secure: smtpPort === 465,
        auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
      },
    })
  : undefined

const siteUrl = getSiteUrl()
const allowedOrigins = getAllowedOrigins()

export default buildConfig({
  serverURL: siteUrl,
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(dirname),
    },
    meta: {
      titleSuffix: ' — CMS Madras Institute',
      icons: [{ rel: 'icon', type: 'image/png', url: '/icons/icon-192.png' }],
    },
    components: {
      graphics: {
        Logo: '/components/admin/Logo#Logo',
        Icon: '/components/admin/Logo#Icon',
      },
    },
    dateFormat: 'd MMMM yyyy, HH:mm',
  },
  collections: [Posts, Authors, Categories, Tags, Pages, Programs, Events, Media, Users],
  globals: [SiteSettings],
  editor: lexicalEditor(),
  email,
  i18n: {
    fallbackLanguage: 'id',
    supportedLanguages: { id },
  },
  secret: secret || 'dev-only-secret-change-me',
  // Hanya origin situs sendiri (dan alamat deployment ini) yang boleh memakai cookie CMS.
  cors: allowedOrigins,
  csrf: allowedOrigins,
  upload: {
    limits: {
      fileSize: 8 * 1024 * 1024, // 8 MB
    },
  },
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  graphQL: {
    // GraphQL tidak dipakai frontend; playground dimatikan di production.
    disablePlaygroundInProduction: true,
  },
  db: postgresAdapter({
    pool: {
      connectionString: process.env.DATABASE_URL || '',
    },
    migrationDir: path.resolve(dirname, 'migrations'),
  }),
  sharp,
  plugins: [
    vercelBlobStorage({
      // Di lokal tanpa token, file disimpan di ./media. Di Vercel token WAJIB.
      enabled: Boolean(process.env.BLOB_READ_WRITE_TOKEN),
      // Field Blob (`_objectKey`) selalu ada di skema, dengan atau tanpa token,
      // agar migrasi dari lokal sama dengan database Vercel (lihat AUDIT-2026-12 #1).
      alwaysInsertFields: true,
      collections: { media: true },
      token: process.env.BLOB_READ_WRITE_TOKEN,
      // Unggah langsung dari browser ke Blob agar tidak terbentur batas body
      // request Vercel Functions (~4.5 MB).
      clientUploads: true,
    }),
  ],
})
