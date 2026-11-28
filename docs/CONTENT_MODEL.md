# Model konten (Payload)

| Koleksi | Isi | Baca publik | Kelola |
|---|---|---|---|
| `posts` | Madras Writings: judul, ringkasan, sampul, isi (Lexical), penulis, kategori, tag, sorotan, status editorial, tanggal terbit, waktu baca (otomatis), `plainText` (pencarian), `previousSlugs` (redirect), meta SEO. Draft & versi aktif. | Hanya terbit | Admin/Editor semua; Penulis miliknya (tanpa publish) |
| `authors` | Profil publik penulis: nama, slug, fokus, bio, foto, tautan, akun terkait (internal) | Ya | Admin/Editor; Penulis profilnya sendiri |
| `categories` | Kategori tulisan (dikelola CMS) | Ya | Admin/Editor |
| `tags` | Tag topik, slug unik | Ya | Buat: semua pengelola; ubah/hapus: Admin/Editor |
| `pages` | Halaman editorial di `/<slug>` (esai filosofis, latar belakang). Slug rute bawaan diblokir. | Hanya terbit | Admin/Editor |
| `programs` | Program unggulan (nama, nama Arab, deskripsi, cakupan, keterangan, urutan). Tanpa jadwal/biaya/pendaftaran. | Hanya terbit | Admin/Editor |
| `events` | Kegiatan publik: waktu, tempat, pemantik, keterangan, poster, tautan info, program terkait | Hanya terbit | Admin/Editor |
| `media` | Gambar publik (JPEG/PNG/WebP/AVIF ≤ 8 MB → WebP), alt wajib, keterangan, kredit, focal point | Ya | Unggah: semua pengelola; hapus: Admin/Editor |
| `users` | Akun CMS: nama, email, peran, aktif, profil penulis | Diri sendiri | Admin |

Global `site-settings`: email resmi, catatan kontak, media sosial resmi, gambar berbagi bawaan.

Relasi: `posts.author → authors`, `posts.category → categories`, `posts.tags → tags`,
`users.authorProfile → authors`, `authors.linkedUser → users`, `events.program → programs`.

Sengaja tidak ada: jurnal, reviewer, DOI/ISSN, submission publik, komentar, keanggotaan.
