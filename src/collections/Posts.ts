import { APIError, type CollectionConfig } from 'payload'

import {
  authorIdOf,
  deletePosts,
  hasRole,
  internalUsers,
  readPosts,
  updatePosts,
} from '@/access'
import { metaField } from '@/fields/meta'
import { slugField } from '@/fields/slug'
import { revalidatePaths } from '@/hooks/revalidate'
import { estimateReadingTime, lexicalToPlainText, type LexicalRoot } from '@/lib/lexical'
import { getSiteUrl } from '@/lib/urls'

type PreviousSlug = { slug?: string | null; id?: string | null }

/**
 * Madras Writings — tulisan lepas/orisinal tim internal.
 * Bukan jurnal ilmiah: tidak ada DOI/ISSN/peer review.
 */
export const Posts: CollectionConfig = {
  slug: 'posts',
  labels: { singular: 'Tulisan', plural: 'Tulisan' },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'author', 'editorialStatus', '_status', 'publishedAt'],
    group: 'Tulisan',
    description:
      'Esai, refleksi, opini, dan catatan para kontributor. Penulis menyimpan draft; Editor/Admin menerbitkan.',
    preview: (doc) =>
      doc?.slug
        ? `${getSiteUrl()}/next/preview?path=${encodeURIComponent(`/tulisan/${doc.slug}`)}`
        : null,
  },
  versions: {
    drafts: true,
    maxPerDoc: 30,
  },
  access: {
    read: readPosts,
    create: internalUsers,
    update: updatePosts,
    delete: deletePosts,
    readVersions: ({ req }) => hasRole(req.user, 'admin', 'editor', 'author'),
  },
  hooks: {
    beforeChange: [
      ({ data, req, originalDoc, operation }) => {
        const user = req.user
        const isEditor = hasRole(user, 'admin', 'editor')

        // Penulis: byline selalu profilnya sendiri dan tidak dapat menerbitkan.
        if (user && !isEditor && hasRole(user, 'author')) {
          const authorId = authorIdOf(user)
          if (!authorId) {
            throw new APIError(
              'Akun Anda belum ditautkan ke profil penulis. Minta Admin menautkannya terlebih dahulu.',
              403,
            )
          }
          data.author = authorId
          if (data._status === 'published') {
            throw new APIError(
              'Penulis tidak dapat menerbitkan langsung. Simpan sebagai draft dan ubah status editorial menjadi "Siap ditinjau".',
              403,
            )
          }
        }

        // Teks polos untuk pencarian & estimasi waktu baca.
        if (data.content) {
          const plain = lexicalToPlainText(data.content as LexicalRoot)
          data.plainText = plain
          data.readingTime = estimateReadingTime(plain)
        }

        if (data._status === 'published') {
          if (!data.publishedAt) data.publishedAt = new Date().toISOString()
          data.editorialStatus = 'published'
        }

        // Simpan slug lama dari tulisan yang sudah terbit agar tautan lama tetap
        // diarahkan (redirect 308) ke alamat baru.
        if (
          operation === 'update' &&
          originalDoc?._status === 'published' &&
          originalDoc.slug &&
          data.slug &&
          originalDoc.slug !== data.slug
        ) {
          const previous: PreviousSlug[] = Array.isArray(data.previousSlugs)
            ? data.previousSlugs
            : Array.isArray(originalDoc.previousSlugs)
              ? originalDoc.previousSlugs
              : []
          const slugs = new Set(previous.map((p) => p.slug).filter(Boolean))
          slugs.add(originalDoc.slug)
          slugs.delete(data.slug)
          data.previousSlugs = Array.from(slugs).map((slug) => ({ slug }))
        }

        return data
      },
    ],
    afterChange: [
      async ({ doc, previousDoc, req }) => {
        if (doc._status === 'published' || previousDoc?._status === 'published') {
          await revalidatePaths(req, [
            '/',
            '/tulisan',
            `/tulisan/${doc.slug}`,
            previousDoc?.slug ? `/tulisan/${previousDoc.slug}` : null,
            '/sitemap.xml',
          ])
        }
        return doc
      },
    ],
    afterDelete: [
      async ({ doc, req }) => {
        await revalidatePaths(req, ['/', '/tulisan', `/tulisan/${doc.slug}`])
        return doc
      },
    ],
  },
  fields: [
    {
      name: 'title',
      label: 'Judul',
      type: 'text',
      required: true,
      maxLength: 180,
    },
    {
      name: 'excerpt',
      label: 'Ringkasan',
      type: 'textarea',
      maxLength: 320,
      admin: {
        description: 'Satu-dua kalimat pengantar. Tampil di daftar tulisan dan saat dibagikan.',
      },
    },
    {
      name: 'coverImage',
      label: 'Gambar sampul',
      type: 'upload',
      relationTo: 'media',
    },
    {
      name: 'content',
      label: 'Isi tulisan',
      type: 'richText',
      required: true,
    },
    metaField,
    // ---- Sidebar ----
    slugField('title'),
    {
      name: 'author',
      label: 'Penulis',
      type: 'relationship',
      relationTo: 'authors',
      required: true,
      index: true,
      admin: {
        position: 'sidebar',
        description: 'Untuk peran Penulis, otomatis diisi dengan profil Anda.',
      },
    },
    {
      name: 'category',
      label: 'Kategori',
      type: 'relationship',
      relationTo: 'categories',
      index: true,
      admin: { position: 'sidebar' },
    },
    {
      name: 'tags',
      label: 'Tag',
      type: 'relationship',
      relationTo: 'tags',
      hasMany: true,
      admin: { position: 'sidebar' },
    },
    {
      name: 'editorialStatus',
      label: 'Status editorial',
      type: 'select',
      defaultValue: 'writing',
      options: [
        { label: 'Sedang ditulis', value: 'writing' },
        { label: 'Siap ditinjau', value: 'in_review' },
        { label: 'Terbit', value: 'published' },
      ],
      admin: {
        position: 'sidebar',
        description:
          'Penanda internal sederhana. Penerbitan tetap melalui tombol "Publish" oleh Editor/Admin.',
      },
    },
    {
      name: 'featured',
      label: 'Tampilkan sebagai sorotan',
      type: 'checkbox',
      defaultValue: false,
      access: {
        update: ({ req }) => hasRole(req.user, 'admin', 'editor'),
        create: ({ req }) => hasRole(req.user, 'admin', 'editor'),
      },
      admin: { position: 'sidebar' },
    },
    {
      name: 'publishedAt',
      label: 'Tanggal terbit',
      type: 'date',
      index: true,
      admin: {
        position: 'sidebar',
        date: { pickerAppearance: 'dayAndTime', displayFormat: 'd MMM yyyy, HH:mm' },
        description: 'Terisi otomatis saat pertama kali diterbitkan.',
      },
      access: {
        update: ({ req }) => hasRole(req.user, 'admin', 'editor'),
        create: ({ req }) => hasRole(req.user, 'admin', 'editor'),
      },
    },
    {
      name: 'readingTime',
      label: 'Waktu baca (menit)',
      type: 'number',
      admin: { position: 'sidebar', readOnly: true },
    },
    {
      name: 'plainText',
      type: 'textarea',
      admin: { hidden: true },
    },
    {
      name: 'previousSlugs',
      label: 'Slug sebelumnya',
      type: 'array',
      admin: {
        readOnly: true,
        position: 'sidebar',
        description: 'Alamat lama yang otomatis dialihkan ke alamat sekarang.',
        condition: (data) => Array.isArray(data?.previousSlugs) && data.previousSlugs.length > 0,
      },
      fields: [{ name: 'slug', type: 'text', index: true }],
    },
  ],
}
