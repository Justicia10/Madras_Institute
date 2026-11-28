import type { CollectionConfig } from 'payload'

import { adminsOrEditors, publishedOrInternal } from '@/access'
import { metaField } from '@/fields/meta'
import { slugField } from '@/fields/slug'
import { revalidatePaths } from '@/hooks/revalidate'
import { getSiteUrl } from '@/lib/urls'

/** Rute yang sudah dipakai kode; halaman CMS tidak boleh memakai slug ini. */
export const RESERVED_PAGE_SLUGS = [
  'admin',
  'api',
  'next',
  'tentang',
  'program',
  'tulisan',
  'penulis',
  'kegiatan',
  'kontak',
  'offline',
  'sitemap',
  'robots',
  'manifest',
]

/** Halaman editorial tambahan (mis. esai filosofis nama Madras, latar belakang). */
export const Pages: CollectionConfig = {
  slug: 'pages',
  labels: { singular: 'Halaman', plural: 'Halaman' },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'slug', '_status', 'updatedAt'],
    group: 'Konten',
    description: 'Halaman teks panjang yang dikelola dari CMS, tampil di alamat /<slug>.',
    preview: (doc) =>
      doc?.slug
        ? `${getSiteUrl()}/next/preview?path=${encodeURIComponent(`/${doc.slug}`)}`
        : null,
  },
  versions: { drafts: true, maxPerDoc: 20 },
  access: {
    read: publishedOrInternal,
    create: adminsOrEditors,
    update: adminsOrEditors,
    delete: adminsOrEditors,
  },
  hooks: {
    afterChange: [
      async ({ doc, previousDoc, req }) => {
        await revalidatePaths(req, [
          `/${doc.slug}`,
          previousDoc?.slug ? `/${previousDoc.slug}` : null,
          '/tentang',
        ])
        return doc
      },
    ],
  },
  fields: [
    { name: 'title', label: 'Judul', type: 'text', required: true },
    {
      name: 'kicker',
      label: 'Label kecil di atas judul',
      type: 'text',
      admin: { description: 'Opsional, mis. "Esai Filosofis".' },
    },
    { name: 'summary', label: 'Ringkasan', type: 'textarea', maxLength: 320 },
    { name: 'content', label: 'Isi', type: 'richText', required: true },
    metaField,
    slugField('title', {
      validate: (value: unknown) => {
        if (typeof value !== 'string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value)) {
          return 'Slug hanya boleh berisi huruf kecil, angka, dan tanda hubung.'
        }
        return RESERVED_PAGE_SLUGS.includes(value)
          ? 'Slug ini sudah dipakai oleh halaman bawaan situs.'
          : true
      },
    }),
  ],
}
