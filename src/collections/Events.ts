import type { CollectionConfig } from 'payload'

import { adminsOrEditors, publishedOrInternal } from '@/access'
import { metaField } from '@/fields/meta'
import { slugField } from '@/fields/slug'
import { revalidatePaths } from '@/hooks/revalidate'
import { getSiteUrl } from '@/lib/urls'
import { validateHttpsUrl } from '@/lib/validators'

/**
 * Kegiatan nyata Madras (kajian, diskusi). Tidak ada pendaftaran/pembayaran
 * di MVP; tautan informasi eksternal opsional.
 */
export const Events: CollectionConfig = {
  slug: 'events',
  labels: { singular: 'Kegiatan', plural: 'Kegiatan' },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'startsAt', '_status'],
    group: 'Konten',
    description: 'Hanya untuk kegiatan yang boleh diumumkan ke publik.',
    preview: (doc) =>
      doc?.slug
        ? `${getSiteUrl()}/next/preview?path=${encodeURIComponent(`/kegiatan/${doc.slug}`)}`
        : null,
  },
  versions: { drafts: true, maxPerDoc: 20 },
  defaultSort: '-startsAt',
  access: {
    read: publishedOrInternal,
    create: adminsOrEditors,
    update: adminsOrEditors,
    delete: adminsOrEditors,
  },
  hooks: {
    afterChange: [
      async ({ doc, req }) => {
        await revalidatePaths(req, ['/', '/kegiatan', `/kegiatan/${doc.slug}`])
        return doc
      },
    ],
  },
  fields: [
    { name: 'title', label: 'Judul kegiatan', type: 'text', required: true },
    { name: 'summary', label: 'Ringkasan', type: 'textarea', maxLength: 320 },
    {
      type: 'row',
      fields: [
        {
          name: 'startsAt',
          label: 'Mulai',
          type: 'date',
          required: true,
          index: true,
          admin: { date: { pickerAppearance: 'dayAndTime' } },
        },
        {
          name: 'endsAt',
          label: 'Selesai',
          type: 'date',
          admin: { date: { pickerAppearance: 'dayAndTime' } },
        },
      ],
    },
    {
      name: 'location',
      label: 'Tempat / media',
      type: 'text',
      admin: { description: 'Mis. "Daring (Google Meet)" atau nama tempat.' },
    },
    {
      name: 'speakers',
      label: 'Pemantik / narasumber',
      type: 'array',
      fields: [
        { name: 'name', label: 'Nama', type: 'text', required: true },
        { name: 'role', label: 'Keterangan', type: 'text' },
      ],
    },
    { name: 'body', label: 'Keterangan', type: 'richText' },
    { name: 'coverImage', label: 'Poster / gambar', type: 'upload', relationTo: 'media' },
    {
      name: 'infoUrl',
      label: 'Tautan informasi (opsional)',
      type: 'text',
      validate: validateHttpsUrl,
    },
    metaField,
    slugField('title'),
    {
      name: 'program',
      label: 'Program terkait',
      type: 'relationship',
      relationTo: 'programs',
      admin: { position: 'sidebar' },
    },
  ],
}
