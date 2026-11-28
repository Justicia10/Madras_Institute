# Panduan CMS untuk pengelola

CMS: `https://<domain>/admin` (lokal: `http://localhost:3000/admin`).

## Peran

| Peran | Dapat |
|---|---|
| **Admin** | Semua: akun pengguna, peran, pengaturan, seluruh konten. |
| **Editor** | Semua tulisan, penulis, kategori, tag, halaman, program, kegiatan; **menerbitkan**. |
| **Penulis** | Menulis & menyunting **tulisannya sendiri** (draft), mengubah profil penulisnya, mengunggah gambar. **Tidak dapat menerbitkan.** |

Penulis wajib ditautkan ke **Profil penulis** oleh Admin (Pengguna → akun → *Profil penulis*).

## Alur tulisan (Madras Writings)

1. **Penulis** → Tulisan → *Create new* → isi judul, ringkasan, isi, kategori/tag, sampul.
2. *Save draft*. Gunakan tombol **Preview** untuk melihat tampilan di situs (hanya terlihat
   oleh pengelola yang login).
3. Bila siap, ubah **Status editorial** menjadi *Siap ditinjau* lalu *Save draft*.
4. **Editor/Admin** memeriksa, memberi masukan, lalu menekan **Publish**. Tanggal terbit
   terisi otomatis; tulisan langsung muncul di `/tulisan`.
5. Menyunting tulisan yang sudah terbit: simpan sebagai draft dulu, lalu *Publish* ulang.

Catatan:
- Waktu baca dihitung otomatis dari isi.
- Mengubah slug tulisan terbit aman: alamat lama dialihkan otomatis.
- *Tampilkan sebagai sorotan* (Editor) menaruh tulisan di posisi utama beranda & daftar.
- Daftar isi muncul otomatis bila tulisan punya ≥ 3 subjudul (Heading 2/3).
- Madras Writings bukan jurnal: tidak ada DOI/ISSN/peer review.

## Gambar

- Format: JPG, PNG, WebP, AVIF; maks 8 MB (otomatis dikonversi ke WebP).
- **Selalu isi Teks alternatif** yang menjelaskan isi gambar.
- Atur *focal point* agar potongan gambar di kartu tetap tepat.

## Halaman, program, kegiatan

- **Halaman**: teks panjang di alamat `/<slug>` (contoh: `/nama-madras`, `/latar-belakang`).
- **Program**: rumusan program unggulan. Jangan menambahkan jadwal/biaya/pendaftaran
  sebelum benar-benar ada.
- **Kegiatan**: hanya kegiatan yang boleh diumumkan publik. Menu *Kegiatan* muncul otomatis
  setelah ada kegiatan terbit.

## Pengaturan situs

Email resmi & media sosial. Menu *Kontak* dan tautan footer muncul otomatis setelah diisi.

## Akun

- Tidak ada pendaftaran publik; akun dibuat Admin.
- Lupa kata sandi: Admin dapat mengatur ulang dari halaman akun (email reset belum dikirim
  karena adapter email belum dipasang).
- Menonaktifkan akun: hapus centang **Akun aktif**.
