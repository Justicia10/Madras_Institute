import type { GroupField } from 'payload'

/** Metadata SEO opsional. Bila kosong, judul & ringkasan dipakai. */
export const metaField: GroupField = {
  name: 'meta',
  label: 'SEO & berbagi (opsional)',
  type: 'group',
  admin: {
    description: 'Kosongkan bila judul dan ringkasan sudah cukup mewakili.',
  },
  fields: [
    {
      name: 'title',
      label: 'Judul SEO',
      type: 'text',
      maxLength: 70,
    },
    {
      name: 'description',
      label: 'Deskripsi SEO',
      type: 'textarea',
      maxLength: 170,
    },
    {
      name: 'image',
      label: 'Gambar untuk dibagikan',
      type: 'upload',
      relationTo: 'media',
    },
  ],
}
