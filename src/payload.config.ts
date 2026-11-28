import { postgresAdapter } from '@payloadcms/db-postgres'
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
import { getSiteUrl } from './lib/urls'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

const secret = process.env.PAYLOAD_SECRET
if (!secret && process.env.NODE_ENV === 'production') {
  throw new Error('PAYLOAD_SECRET wajib diisi di environment production.')
}

const siteUrl = getSiteUrl()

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
  i18n: {
    fallbackLanguage: 'id',
    supportedLanguages: { id },
  },
  secret: secret || 'dev-only-secret-change-me',
  // Hanya origin situs sendiri yang boleh memanggil API dengan cookie.
  cors: [siteUrl],
  csrf: [siteUrl],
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
      collections: { media: true },
      token: process.env.BLOB_READ_WRITE_TOKEN,
      // Unggah langsung dari browser ke Blob agar tidak terbentur batas body
      // request Vercel Functions (~4.5 MB).
      clientUploads: true,
    }),
  ],
})
