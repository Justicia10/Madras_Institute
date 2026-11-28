import type { TextField } from 'payload'

import { isValidSlug, slugify } from '@/lib/slugify'

/**
 * Field slug standar: dibuat otomatis dari field sumber (mis. judul) bila
 * kosong, dinormalisasi, unik, dan divalidasi agar aman dipakai di URL.
 */
export function slugField(sourceField = 'title', overrides: Partial<TextField> = {}): TextField {
  return {
    name: 'slug',
    label: 'Slug (URL)',
    type: 'text',
    required: true,
    unique: true,
    index: true,
    admin: {
      position: 'sidebar',
      description:
        'Bagian alamat halaman. Dibuat otomatis dari judul bila dikosongkan. Hanya huruf kecil, angka, dan tanda hubung.',
    },
    hooks: {
      beforeValidate: [
        ({ value, siblingData }) => {
          if (typeof value === 'string' && value.trim()) return slugify(value)
          const source = siblingData?.[sourceField]
          return typeof source === 'string' ? slugify(source) : value
        },
      ],
    },
    validate: (value: unknown) =>
      isValidSlug(value) || 'Slug hanya boleh berisi huruf kecil, angka, dan tanda hubung.',
    ...overrides,
  } as TextField
}
