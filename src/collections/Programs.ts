import type { CollectionConfig } from 'payload'

import { adminsOrEditors, publishedOrInternal } from '@/access'
import { slugField } from '@/fields/slug'
import { revalidatePaths } from '@/hooks/revalidate'

/**
 * Program unggulan sesuai profil lembaga. Sengaja TIDAK ada field jadwal,
 * biaya, kuota, atau pendaftaran: jangan tampilkan program sebagai layanan
 * aktif sebelum datanya benar-benar ada.
 */
export const Programs: CollectionConfig = {
  slug: 'programs',
  labels: { singular: 'Program', plural: 'Program' },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'order', '_status'],
    group: 'Konten',
  },
  versions: { drafts: true, maxPerDoc: 20 },
  defaultSort: 'order',
  access: {
    read: publishedOrInternal,
    create: adminsOrEditors,
    update: adminsOrEditors,
    delete: adminsOrEditors,
  },
  hooks: {
    afterChange: [
      async ({ doc, req }) => {
        await revalidatePaths(req, ['/', '/program'])
        return doc
      },
    ],
  },
  fields: [
    { name: 'title', label: 'Nama program', type: 'text', required: true },
    {
      name: 'arabicTitle',
      label: 'Nama dalam bahasa Arab (opsional)',
      type: 'text',
      admin: { rtl: true },
    },
    {
      name: 'summary',
      label: 'Deskripsi',
      type: 'textarea',
      required: true,
      admin: { description: 'Gunakan rumusan resmi dari profil lembaga.' },
    },
    {
      name: 'focus',
      label: 'Cakupan',
      type: 'array',
      admin: { description: 'Butir-butir cakupan program (opsional).' },
      fields: [{ name: 'item', label: 'Butir', type: 'text', required: true }],
    },
    {
      name: 'body',
      label: 'Keterangan tambahan',
      type: 'richText',
      admin: { description: 'Opsional. Isi hanya informasi yang sudah dikonfirmasi.' },
    },
    { name: 'coverImage', label: 'Gambar', type: 'upload', relationTo: 'media' },
    slugField('title'),
    {
      name: 'order',
      label: 'Urutan',
      type: 'number',
      defaultValue: 10,
      admin: { position: 'sidebar' },
    },
  ],
}
