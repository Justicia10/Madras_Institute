import type { CollectionConfig } from 'payload'

import { adminFieldOnly, anyone, authorIdOf, hasRole, internalFieldOnly } from '@/access'
import { slugField } from '@/fields/slug'
import { revalidatePaths } from '@/hooks/revalidate'
import { validateHttpsUrl } from '@/lib/validators'

/** Profil publik penulis (byline). Terpisah dari akun login. */
export const Authors: CollectionConfig = {
  slug: 'authors',
  labels: { singular: 'Penulis', plural: 'Penulis' },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'roleOrFocus', 'updatedAt'],
    group: 'Tulisan',
    description:
      'Identitas publik penulis. Isi hanya informasi yang telah disetujui pemiliknya.',
  },
  access: {
    read: anyone,
    create: ({ req }) => hasRole(req.user, 'admin', 'editor'),
    update: ({ req }) => {
      if (hasRole(req.user, 'admin', 'editor')) return true
      const own = authorIdOf(req.user)
      return hasRole(req.user, 'author') && own ? { id: { equals: own } } : false
    },
    delete: ({ req }) => hasRole(req.user, 'admin'),
  },
  hooks: {
    afterChange: [
      async ({ doc, req }) => {
        await revalidatePaths(req, ['/tulisan', `/penulis/${doc.slug}`])
        return doc
      },
    ],
  },
  fields: [
    { name: 'name', label: 'Nama tampilan', type: 'text', required: true },
    slugField('name'),
    {
      name: 'roleOrFocus',
      label: 'Bidang minat / fokus tulisan',
      type: 'text',
      admin: {
        description: 'Contoh: "Bahasa Arab & turats". Bukan jabatan formal kecuali memang resmi.',
      },
    },
    { name: 'bio', label: 'Bio singkat', type: 'textarea', maxLength: 600 },
    { name: 'avatar', label: 'Foto', type: 'upload', relationTo: 'media' },
    {
      name: 'socialLinks',
      label: 'Tautan',
      type: 'array',
      maxRows: 5,
      fields: [
        { name: 'label', label: 'Label', type: 'text', required: true },
        { name: 'url', label: 'URL', type: 'text', required: true, validate: validateHttpsUrl },
      ],
    },
    {
      name: 'linkedUser',
      label: 'Akun CMS terkait',
      type: 'relationship',
      relationTo: 'users',
      access: {
        read: internalFieldOnly,
        create: adminFieldOnly,
        update: adminFieldOnly,
      },
      admin: { position: 'sidebar' },
    },
  ],
}

