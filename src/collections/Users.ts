import { APIError, type CollectionConfig } from 'payload'

import { adminFieldOnly, admins, hasRole, isActiveUser } from '@/access'

/**
 * Akun untuk masuk ke CMS. Tidak ada pendaftaran publik: akun dibuat oleh Admin.
 * Identitas publik penulis dikelola terpisah di koleksi `authors`.
 */
export const Users: CollectionConfig = {
  slug: 'users',
  labels: { singular: 'Pengguna', plural: 'Pengguna' },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'email', 'role', 'active'],
    group: 'Pengaturan',
    description: 'Akun pengelola CMS. Hanya Admin yang dapat membuat atau menonaktifkan akun.',
  },
  auth: {
    maxLoginAttempts: 5,
    lockTime: 10 * 60 * 1000,
    tokenExpiration: 60 * 60 * 8,
    cookies: {
      sameSite: 'Lax',
      secure: process.env.NODE_ENV === 'production',
    },
  },
  access: {
    // Akun nonaktif tidak dapat membuka panel admin.
    admin: ({ req }) => isActiveUser(req.user),
    create: admins,
    read: ({ req }) => {
      if (hasRole(req.user, 'admin')) return true
      if (isActiveUser(req.user)) return { id: { equals: req.user!.id } }
      return false
    },
    update: ({ req }) => {
      if (hasRole(req.user, 'admin')) return true
      if (isActiveUser(req.user)) return { id: { equals: req.user!.id } }
      return false
    },
    delete: admins,
    unlock: admins,
  },
  hooks: {
    beforeLogin: [
      ({ user }) => {
        if (user && (user as { active?: boolean }).active === false) {
          throw new APIError('Akun ini telah dinonaktifkan. Hubungi Admin Madras.', 403)
        }
        return user
      },
    ],
    beforeChange: [
      async ({ data, operation, req }) => {
        // Akun pertama yang dibuat (melalui layar "buat admin pertama")
        // otomatis menjadi Admin aktif.
        if (operation === 'create') {
          const { totalDocs } = await req.payload.count({
            collection: 'users',
            overrideAccess: true,
            req,
          })
          if (totalDocs === 0) {
            data.role = 'admin'
            data.active = true
          }
        }
        return data
      },
    ],
  },
  fields: [
    {
      name: 'name',
      label: 'Nama',
      type: 'text',
      required: true,
    },
    {
      name: 'role',
      label: 'Peran',
      type: 'select',
      required: true,
      defaultValue: 'author',
      saveToJWT: true,
      options: [
        { label: 'Admin', value: 'admin' },
        { label: 'Editor', value: 'editor' },
        { label: 'Penulis', value: 'author' },
      ],
      access: {
        // Tanpa user: hanya terjadi pada pembuatan admin pertama (koleksi
        // melarang create publik), lalu hook di atas memaksa peran Admin.
        create: ({ req }) => !req.user || hasRole(req.user, 'admin'),
        update: adminFieldOnly,
      },
      admin: {
        position: 'sidebar',
        condition: (_data, _sibling, { user }) => Boolean(user),
        description:
          'Admin: seluruh sistem. Editor: semua konten & penerbitan. Penulis: menulis dan mengelola tulisannya sendiri.',
      },
    },
    {
      name: 'active',
      label: 'Akun aktif',
      type: 'checkbox',
      defaultValue: true,
      saveToJWT: true,
      access: {
        create: adminFieldOnly,
        update: adminFieldOnly,
      },
      admin: {
        position: 'sidebar',
        condition: (_data, _sibling, { user }) => Boolean(user),
        description: 'Hapus centang untuk mencabut akses tanpa menghapus riwayat tulisan.',
      },
    },
    {
      name: 'authorProfile',
      label: 'Profil penulis',
      type: 'relationship',
      relationTo: 'authors',
      access: {
        create: adminFieldOnly,
        update: adminFieldOnly,
      },
      admin: {
        position: 'sidebar',
        condition: (_data, _sibling, { user }) => Boolean(user),
        description:
          'Wajib untuk peran Penulis: menentukan byline publik dan tulisan yang boleh disunting.',
      },
    },
  ],
}
