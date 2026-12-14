# Catatan keputusan & asumsi

Dokumen ini mencatat keputusan teknis dan asumsi yang diambil saat membangun MVP, sesuai
CLAUDE.md §0 dan §18. Semua dapat diubah — perbarui catatan ini bila berubah.

## Keputusan teknis

| # | Keputusan | Alasan |
|---|---|---|
| D1 | **Next.js 16.4.6 + Payload 3.94.2** dari template resmi `create-payload-app` (blank, Postgres). | Baseline paling kompatibel saat build (Nov 2026). |
| D2 | **pnpm 11.29.0** dipin via `packageManager` (Corepack). Izin build script (`esbuild`, `sharp`) di `pnpm-workspace.yaml` → `allowBuilds`. | pnpm 11 tidak lagi membaca `pnpm.onlyBuiltDependencies` di package.json. |
| D3 | **Tailwind CSS v4** dengan token di `src/app/(frontend)/globals.css` (`@theme`). Tidak memakai shadcn/ui. | Visual publik bersifat editorial-kustom; CMS memakai UI Payload sendiri. Tidak ada komponen fungsional yang membutuhkan shadcn saat ini. |
| D4 | **GSAP 3.15 + ScrollTrigger** satu-satunya mesin animasi. Tanpa smooth-scroll library. | CLAUDE.md §3.3. |
| D5 | **Service worker ditulis tangan** (`public/sw.js`), bukan Serwist/next-pwa. | Next 16 membangun dengan Turbopack; plugin SW berbasis webpack berisiko. SW kecil ini mudah diaudit dan mengikuti panduan PWA resmi Next.js. |
| D6 | **Header situs selalu gelap.** | Logo horizontal resmi hanya tersedia dengan teks putih; tidak membuat varian warna logo yang tidak resmi. |
| D7 | Entrance scene (Des 2026): **3D WebGL (three.js)** — meja belajar kayu tua, kitab terbuka & tumpukan kitab lusuh, botol tinta, lampu meja, rak kitab di dinding; tangan ter-rig (model WebXR generic-hand, lisensi W3C) dipose menggenggam pena tinta & menulis bahasa Arab di tekstur kertas; **tekan & tahan** mengisi tinta, lalu kamera menyelam ke motto. Cadangan otomatis: ilustrasi SVG 2.5D bila WebGL tidak ada, *save-data*, atau pemuatan > 8 dtk. | Permintaan tim. three.js (±155 KB gzip) + model 92 KB hanya dimuat saat intro tampil. Tekstur meja, kertas, kulit kitab, dan rak kitab dibuat dengan Figma AI di akun tim (file "Madras Institute — Tekstur Intro 3D"), disimpan sebagai WebP di `public/textures` (±372 KB); tekstur prosedural tetap jadi cadangan bila gagal dimuat. |
| D8 | Warna token: **gold `#BB9436`, navy `#06325C`** — disampling dari PNG logo resmi 6250 px (bukan kandidat `#BC9636`/`#0B3459` di CLAUDE.md). | Lebih akurat terhadap aset asli. Masih perlu konfirmasi kode warna resmi dari desainer. |
| D9 | `--color-gold-deep: #7A5C18` (5,5:1 di ivory) untuk teks emas kecil di latar terang; nilai awal #8A6A1F ternyata 4,43:1 (audit Des 2026). | Gold asli kontrasnya ±2.6:1 di ivory (gagal WCAG AA untuk teks kecil). |
| D10 | Font: **Newsreader** (serif display & isi artikel), **Plus Jakarta Sans** (UI), **Amiri** (Arab) via `next/font/google` (self-hosted saat build, lisensi OFL). | Editorial, terbaca, mendukung transliterasi (ā, ṣ, ḥ) dan harakat. |
| D11 | Rute publik berbahasa Indonesia: `/tentang`, `/program`, `/tulisan`, `/penulis/[slug]`, `/kegiatan`, `/kontak`, halaman CMS di `/[slug]`. Label menu publikasi: **"Tulisan"**, nama ruang: **"Madras Writings"**. | Bahasa utama MVP adalah Indonesia (CLAUDE.md §12). Nama final belum diputuskan (§18). |
| D12 | **Kegiatan** & **Kontak** hanya muncul di navigasi/sitemap bila datanya ada (kegiatan terbit / kanal kontak diisi di Pengaturan situs). `/kontak` → 404 bila kosong. | "Jangan membuat halaman kosong hanya untuk memenuhi daftar." |
| D13 | Panel admin hanya Bahasa Indonesia (`i18n.supportedLanguages: { id }`). | Pengelola berbahasa Indonesia. Tambah `en` di `payload.config.ts` bila perlu. |
| D14 | Halaman publik memakai ISR (`revalidate = 300`) + revalidasi on-demand dari hook `afterChange`. Detail tulisan dibuat saat pertama diminta (`generateStaticParams` kosong). | Build tidak bergantung pada jumlah konten; perubahan CMS langsung tampil. |
| D15 | Pratinjau draft: `/next/preview?path=…` hanya bila **user CMS aktif terautentikasi** (cookie Payload), lalu draft mode. Cookie draft mode sendiri tidak memberi akses draft — halaman memverifikasi ulang user. | Tidak memakai shared secret yang bisa bocor. |
| D16 | Slug tulisan terbit yang diubah disimpan di `previousSlugs`; alamat lama → **redirect 308**. | CLAUDE.md §7.1. |
| D17 | Pencarian: `like` Postgres pada `title`, `excerpt`, dan `plainText` (teks polos yang dihitung dari isi saat simpan). | Cukup untuk skala MVP; tanpa layanan pencarian eksternal. |
| D18 | Media: hanya JPEG/PNG/WebP/AVIF, maks 8 MB, dikonversi ke WebP; **SVG ditolak** (dapat memuat skrip). Nama file disanitasi. `clientUploads: true` untuk Vercel Blob. | CLAUDE.md §13.3 & batas body Vercel Functions. |
| D19 | Production schema via **migrations** (`src/migrations`), dijalankan oleh `vercel-build` (`payload migrate && next build`). Development memakai `push` otomatis Payload. | CLAUDE.md §6.4 & §16.3. |
| D20 | Region Vercel `sin1` (Singapura) di `vercel.json`. | Dekat dengan pembaca di Indonesia; pilih region Neon `aws-ap-southeast-1` agar latensi DB rendah. |
| D21 | Audit Des 2026: font hanya preload subset `latin`, Amiri 1 ketebalan, intro ±2,5 dtk, GSAP dimuat dinamis, hero langsung tampil pada kunjungan ulang. | Performa mobile (LCP 5,6–6,6 dtk). |
| D22 | Email via SMTP (`@payloadcms/email-nodemailer`), mati bila `SMTP_HOST` kosong. | Bisa Gmail sekarang, Resend setelah domain ada, tanpa ganti kode. |
| D23 | Vercel Blob `alwaysInsertFields: true`. | Skema media sama di lokal & Vercel (bug Des 2026). |

## Asumsi konten (perlu dikonfirmasi tim)

- **Program unggulan** (4) di-seed dari rumusan profil lembaga apa adanya, ditampilkan sebagai
  "arah pengembangan", tanpa jadwal/pendaftaran/biaya. Halaman Program menyertakan catatan
  bahwa kegiatan yang benar-benar berjalan diumumkan tersendiri.
- **Esai filosofis** dan **Latar Belakang** dimasukkan utuh sebagai halaman CMS
  (`/nama-madras`, `/latar-belakang`) agar dapat disunting tim. Dua salah ketik spasi pada PDF
  ("Al-Quranbukanlah", "Al-Quranmenjadi") diperbaiki.
- **"Since 17/11/2026"** pada dokumen Penjelasan Logo ditampilkan apa adanya di bagian
  Identitas — belum ditafsirkan sebagai tanggal pendirian resmi.
- **Pengurus**: hanya nama & jabatan sesuai profil; tanpa foto/biografi.
- **Kategori awal** (Esai, Refleksi, Pemikiran, Literasi, Opini, Catatan) di-seed sebagai
  contoh dari CLAUDE.md §7.1; dapat diubah/dihapus di CMS.
- **Profil penulis** tidak di-seed — dibuat Admin dengan data yang disetujui masing-masing.
- **Kegiatan** "Ngaderes Kitab Ar-Rasulul Muallim" (23 Nov 2026) tidak dimasukkan karena
  poster bertanda "Edisi Internal".
- **Teks Arab** "دِرَاسَة" ditampilkan di samping "Dirasah"; tidak ada padanan Arab yang
  dipasangkan untuk "Ngaderes" (istilah lokal) agar tidak menambah klaim kebahasaan.
- Ornamen kaligrafi hero memakai akar kata **دَرَسَ** (darasa) yang dibahas di esai.

## Dikonfirmasi pemilik proyek (28 Nov 2026)

- Kontak resmi: **WhatsApp 0896-0885-6721** (`https://wa.me/6289608856721`), diisi lewat `pnpm seed` ke Pengaturan situs.
- Node dinaikkan ke 22.23.5 di mesin pengembangan.

## Hal yang belum diputuskan (dari CLAUDE.md §18)

Domain, logo SVG resmi, kode HEX resmi, font final, foto, email & media sosial lain, nama
final menu publikasi, siapa Admin/Editor/Penulis, kebijakan review sebelum terbit, kebutuhan
halaman Kegiatan saat launch, plan Neon/Vercel/Blob, kebijakan privasi.
