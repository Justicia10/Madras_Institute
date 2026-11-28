import type { CollectionConfig } from 'payload'

import { adminsOrEditors, anyone, internalUsers } from '@/access'

/**
 * Aset publik (sampul, gambar tulisan, foto). Hanya gambar yang diizinkan;
 * SVG ditolak karena dapat memuat skrip. Batas ukuran diatur di payload.config.
 */
export const Media: CollectionConfig = {
  slug: 'media',
  labels: { singular: 'Media', plural: 'Media' },
  admin: {
    group: 'Konten',
    defaultColumns: ['filename', 'alt', 'updatedAt'],
    description: 'Gambar publik. Selalu isi teks alternatif (alt) yang menjelaskan isi gambar.',
  },
  access: {
    read: anyone,
    create: internalUsers,
    update: internalUsers,
    delete: adminsOrEditors,
  },
  upload: {
    mimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/avif'],
    focalPoint: true,
    adminThumbnail: 'thumbnail',
    imageSizes: [
      { name: 'thumbnail', width: 480 },
      { name: 'card', width: 960 },
      { name: 'wide', width: 1600 },
      { name: 'og', width: 1200, height: 630, position: 'centre' },
    ],
    formatOptions: { format: 'webp', options: { quality: 82 } },
  },
  hooks: {
    beforeOperation: [
      ({ args, operation }) => {
        // Sanitasi nama file: huruf kecil, tanpa spasi/karakter aneh.
        if ((operation === 'create' || operation === 'update') && args.req?.file?.name) {
          const original = args.req.file.name
          const dot = original.lastIndexOf('.')
          const base = (dot > 0 ? original.slice(0, dot) : original)
            .normalize('NFKD')
            .replace(/[̀-ͯ]/g, '')
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-+|-+$/g, '')
            .slice(0, 80)
          const ext = dot > 0 ? original.slice(dot).toLowerCase().replace(/[^.a-z0-9]/g, '') : ''
          args.req.file.name = `${base || 'gambar'}${ext}`
        }
        return args
      },
    ],
  },
  fields: [
    {
      name: 'alt',
      label: 'Teks alternatif',
      type: 'text',
      required: true,
      admin: { description: 'Deskripsi singkat isi gambar untuk pembaca layar.' },
    },
    { name: 'caption', label: 'Keterangan', type: 'text' },
    { name: 'credit', label: 'Kredit / sumber', type: 'text' },
  ],
}
