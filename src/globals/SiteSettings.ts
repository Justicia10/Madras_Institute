import type { GlobalConfig } from 'payload'

import { adminsOrEditors, anyone } from '@/access'
import { revalidatePaths } from '@/hooks/revalidate'
import { validateHttpsUrl } from '@/lib/validators'

/**
 * Pengaturan situs: kanal kontak resmi & media sosial. Halaman Kontak dan
 * tautan di footer hanya muncul bila data di sini sudah diisi.
 */
export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: 'Pengaturan situs',
  admin: { group: 'Pengaturan' },
  access: {
    read: anyone,
    update: adminsOrEditors,
  },
  hooks: {
    afterChange: [
      async ({ doc, req }) => {
        await revalidatePaths(req, ['/', '/kontak', '/tentang'])
        return doc
      },
    ],
  },
  fields: [
    {
      name: 'contactEmail',
      label: 'Email resmi',
      type: 'email',
      admin: { description: 'Kosongkan bila belum ada kanal resmi yang disepakati.' },
    },
    {
      name: 'contactNote',
      label: 'Catatan kontak',
      type: 'textarea',
      maxLength: 400,
      admin: { description: 'Opsional, mis. jam respons atau keterangan lokasi.' },
    },
    {
      name: 'socialLinks',
      label: 'Media sosial resmi',
      type: 'array',
      maxRows: 8,
      fields: [
        {
          name: 'platform',
          label: 'Platform',
          type: 'select',
          required: true,
          options: [
            { label: 'Instagram', value: 'instagram' },
            { label: 'YouTube', value: 'youtube' },
            { label: 'TikTok', value: 'tiktok' },
            { label: 'X / Twitter', value: 'x' },
            { label: 'Facebook', value: 'facebook' },
            { label: 'Telegram', value: 'telegram' },
            { label: 'WhatsApp', value: 'whatsapp' },
            { label: 'Lainnya', value: 'other' },
          ],
        },
        { name: 'label', label: 'Label tampilan', type: 'text' },
        { name: 'url', label: 'URL', type: 'text', required: true, validate: validateHttpsUrl },
      ],
    },
    {
      name: 'defaultOgImage',
      label: 'Gambar berbagi bawaan',
      type: 'upload',
      relationTo: 'media',
      admin: { description: 'Opsional. Bila kosong, dipakai gambar logo bawaan.' },
    },
  ],
}
