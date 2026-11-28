import type { CollectionConfig } from 'payload'

import { adminsOrEditors, anyone, internalUsers } from '@/access'
import { slugField } from '@/fields/slug'
import { revalidatePaths } from '@/hooks/revalidate'

/** Kategori tulisan — dikelola Editor/Admin dari CMS, tidak di-hardcode. */
export const Categories: CollectionConfig = {
  slug: 'categories',
  labels: { singular: 'Kategori', plural: 'Kategori' },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'slug'],
    group: 'Tulisan',
  },
  access: {
    read: anyone,
    create: adminsOrEditors,
    update: adminsOrEditors,
    delete: adminsOrEditors,
  },
  hooks: {
    afterChange: [
      async ({ doc, req }) => {
        await revalidatePaths(req, ['/tulisan'])
        return doc
      },
    ],
  },
  fields: [
    { name: 'name', label: 'Nama', type: 'text', required: true, unique: true },
    slugField('name'),
    { name: 'description', label: 'Deskripsi', type: 'textarea', maxLength: 300 },
  ],
}

/** Tag topik spesifik. Slug unik mencegah duplikat beda kapitalisasi. */
export const Tags: CollectionConfig = {
  slug: 'tags',
  labels: { singular: 'Tag', plural: 'Tag' },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'slug'],
    group: 'Tulisan',
  },
  access: {
    read: anyone,
    create: internalUsers,
    update: adminsOrEditors,
    delete: adminsOrEditors,
  },
  fields: [
    {
      name: 'name',
      label: 'Nama',
      type: 'text',
      required: true,
      hooks: {
        beforeValidate: [({ value }) => (typeof value === 'string' ? value.trim() : value)],
      },
    },
    slugField('name'),
  ],
}
