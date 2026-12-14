# Deployment — GitHub, Neon, Vercel

> Jangan arahkan Preview/lokal ke database Production. Jangan menjalankan migrasi
> destruktif pada Production tanpa backup.

## 1. Prasyarat

- Repo GitHub: `Justicia10/Madras_Institute`.
- Akun **Neon** (PostgreSQL) dan **Vercel**.
- Node **22.23.5+** (lihat `.nvmrc`; Vercel memakai Node 22.x terbaru) dan Corepack (pnpm 11).

## 2. Database Neon

> **Status (29 Nov 2026): sudah disiapkan.** Project `Madras_Institute`
> (`empty-cloud-40974026`, region `aws-ap-southeast-1`, Postgres 18) memiliki branch
> `production` (default) dan `development`. Keduanya sudah dimigrasi dan di-seed.
> Connection string pooled + `PAYLOAD_SECRET` yang disiapkan ada di
> `.local/neon-connections.env` (lokal, tidak di-commit).
> Branch `development` dipakai untuk environment **Preview** di Vercel.

1. Buat project Neon, region **AWS ap-southeast-1 (Singapore)**.
2. Buat dua branch/database terpisah: `production` dan `preview` (opsional `development`).
3. Salin **pooled connection string** (host berisi `-pooler`) + `?sslmode=require` untuk
   tiap branch.

## 3. Vercel Blob

> **Status (29 Nov 2026): sudah dibuat.** Store `madras-media` (Production) dan
> `madras-media-preview` (Preview), region `sin1`, akses publik, token sudah terpasang
> otomatis di project.

1. Di Vercel → Storage → **Blob** → buat store (mis. `madras-media`).
2. Hubungkan ke project; Vercel menambahkan `BLOB_READ_WRITE_TOKEN` otomatis.
   Untuk isolasi, gunakan store berbeda bagi Preview dan Production.

## 4. Project Vercel

> **Status (29 Nov 2026): sudah di-deploy.** Project `madras-institute` (akun
> `alwafymatahari-8599`, Hobby) → https://madras-institute.vercel.app. Env Production &
> Preview sudah diisi (lihat tabel), plus `ENABLE_EXPERIMENTAL_COREPACK=1` agar Vercel
> memakai pnpm 11 dari `packageManager`. Deploy pertama dilakukan lewat CLI
> (`vercel deploy --prod`).
> **GitHub tersambung** (`Justicia10/Madras_Institute`, production branch `main`):
> setiap push ke `main` → Production; branch/PR lain → Preview.

1. Import repo GitHub. Framework terdeteksi Next.js; `vercel.json` sudah mengatur
   `installCommand` (pnpm via Corepack), `buildCommand` (`pnpm run vercel-build` →
   **`payload migrate` lalu `next build`**), dan region `sin1`.
2. Environment variables (Settings → Environment Variables), **terpisah** per environment:

| Variabel | Production | Preview |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | `https://<domain-resmi>` | URL preview (atau biarkan kosong → memakai `VERCEL_URL`) |
| `PAYLOAD_SECRET` | string acak ≥ 32 karakter | string acak **berbeda** |
| `DATABASE_URL` | Neon branch `production` (pooled) | Neon branch `preview` |
| `BLOB_READ_WRITE_TOKEN` | token store production | token store preview |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `EMAIL_FROM_ADDRESS` | opsional — email reset kata sandi (lihat `.env.example`) | opsional |

> `NEXT_PUBLIC_SITE_URL` di-inline saat build; ubah variabel lalu **redeploy**.
> Payload memakai nilainya untuk `serverURL`, CORS, dan CSRF — login CMS gagal bila
> tidak sama dengan domain yang dibuka.

3. Deploy. Branch `main` → Production; branch lain/PR → Preview.

## 5. Setelah deploy pertama

1. Buka `https://<domain>/admin` → buat **admin pertama** (otomatis berperan Admin).
2. Seed konten resmi sudah dijalankan untuk branch `production` dan `development`. Bila perlu
   mengulang, arahkan ke DB target **dan** set `NODE_ENV=production` agar Payload tidak
   memakai mode push development:

   ```powershell
   $env:NODE_ENV="production"; $env:DATABASE_URL="<pooled-url>"; pnpm seed
   ```

   Seed bersifat idempoten: hanya membuat program, halaman esai/latar belakang, dan
   kategori bila belum ada. Tidak membuat tulisan/penulis fiktif.
3. Di CMS: buat **Penulis** (profil publik), buat akun Editor/Penulis, tautkan
   *Profil penulis* pada akun Penulis.
4. Isi **Pengaturan situs** (email/media sosial resmi) bila sudah disepakati — tautan
   Kontak otomatis muncul.

## 6. Verifikasi pasca-deploy

- `https://<domain>/manifest.webmanifest` valid; Chrome DevTools → Application →
  Service Workers: `sw.js` aktif; Lighthouse "Installable".
- `/robots.txt` (Preview otomatis `Disallow: /`), `/sitemap.xml`.
- Bagikan satu URL tulisan ke validator Open Graph.
- Uji login CMS, unggah gambar (harus tersimpan di Blob), pratinjau draft.

## 7. Perubahan schema (migrasi)

```powershell
# setelah mengubah koleksi/field secara lokal
pnpm migrate:create nama-perubahan
pnpm generate:types
git add src/migrations src/payload-types.ts
```

`vercel-build` menjalankan `payload migrate` sebelum build. Untuk perubahan berisiko
(rename/hapus kolom) buat backup Neon (branch snapshot) sebelum merge ke `main`.

## 8. Backup & pemulihan

- Neon menyediakan *point-in-time restore*; buat branch snapshot sebelum migrasi besar.
- Ekspor manual: `pg_dump "<url>" -Fc -f madras-YYYYMMDD.dump`
  (jangan commit file dump — berisi data akun).
- Restore ke branch baru: `pg_restore -d "<url-branch-baru>" madras-YYYYMMDD.dump`.
- Media di Vercel Blob tidak ikut backup database; unduh berkala bila diperlukan.

## 9. Menonaktifkan pengelola

CMS → Pengguna → buka akun → hapus centang **Akun aktif**. Akun tidak dapat login,
tulisan dan riwayatnya tetap utuh.
