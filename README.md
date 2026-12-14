# Madras Institute — Website & CMS

Website kelembagaan, ruang tulisan (**Madras Writings**), dan CMS untuk Madras Institute.

> *Menjaga akar, sembari terus menumbuhkan cabang.* — بالعلم نحيي الأمة

Pedoman proyek ada di [CLAUDE.md](CLAUDE.md). Keputusan & asumsi: [docs/DECISIONS.md](docs/DECISIONS.md).

## Stack

Next.js 16 (App Router) · Payload CMS 3 · PostgreSQL (Neon) · Vercel Blob · Tailwind CSS 4 ·
GSAP + ScrollTrigger · TypeScript strict · Vitest · Playwright · pnpm 11 · Vercel.

## Fitur

- **Situs publik**: Beranda sinematik (entrance scene, layered parallax, scroll text reveal),
  Tentang (filosofi nama, latar belakang, visi-misi, nilai, identitas logo, pengurus),
  Program unggulan, Tulisan (sorotan, filter kategori/penulis, pencarian, paginasi),
  detail tulisan (daftar isi, progres baca, bagikan, tulisan terkait), halaman penulis,
  Kegiatan & Kontak (muncul otomatis bila datanya ada), halaman CMS (`/[slug]`).
- **CMS** di `/admin` (Bahasa Indonesia): peran Admin/Editor/Penulis, draft & publish,
  pratinjau draft, versi, media dengan validasi, redirect slug lama.
- **PWA**: manifest, ikon, service worker dengan offline fallback; area admin/API tidak di-cache.
- **SEO**: metadata per halaman, canonical, Open Graph, `sitemap.xml`, `robots.txt`,
  JSON-LD `Organization`/`WebSite`/`BlogPosting`.
- **Aksesibilitas**: HTML semantik, skip link, fokus terlihat, reduced-motion dihormati,
  teks Arab `lang="ar" dir="rtl"`.

## Menjalankan lokal

Prasyarat: Node **22.23.5+** (`.nvmrc`), Corepack, PostgreSQL.

```powershell
corepack enable
pnpm install
Copy-Item .env.example .env   # lalu isi PAYLOAD_SECRET & DATABASE_URL
```

Database lokal — pilih salah satu:

- **Postgres lokal terpasang** (binary di PATH): `pnpm db:local:start` membuat instance di
  `./.local/pgdata`, port 54329 → `DATABASE_URL=postgres://postgres@localhost:54329/madras`.
- **Neon** branch development: tempel pooled connection string ke `DATABASE_URL`.

```powershell
pnpm dev     # http://localhost:3000  (CMS: /admin → buat admin pertama)
pnpm seed    # isi program, halaman esai & latar belakang, kategori awal (idempoten)
```

## Perintah

| Perintah | Fungsi |
|---|---|
| `pnpm dev` | Server development (schema di-push otomatis) |
| `pnpm build` / `pnpm start` | Build & jalankan production |
| `pnpm lint` · `pnpm typecheck` | ESLint · TypeScript |
| `pnpm test:unit` | Unit test (tanpa DB) |
| `pnpm test:int` | Integration test Payload (DB `madras_test`, dikosongkan oleh test) |
| `pnpm test:e2e` | Playwright terhadap build production (DB `madras_e2e`); jalankan `pnpm build` dulu. Tambah `PLAYWRIGHT_CHANNEL=chrome` untuk memakai Chrome terpasang |
| `pnpm seed` | Seed konten resmi (program, halaman, kategori, kontak WhatsApp) |
| `pnpm users:test` | Akun uji Admin/Editor/Penulis — **hanya DB lokal**; kredensial ditulis ke `.local/akun-uji.md` |
| `pnpm migrate:create <nama>` · `pnpm migrate` | Migrasi schema production |
| `pnpm generate:types` · `pnpm generate:importmap` | Regenerasi tipe & import map Payload |

## Struktur

```text
src/
  app/(frontend)/     situs publik (layout, halaman, error/not-found/offline, preview)
  app/(payload)/      admin & API Payload (generated)
  app/{sitemap,robots,manifest}.ts
  collections/        Posts, Authors, Categories/Tags, Pages, Programs, Events, Media, Users
  globals/            SiteSettings
  access/             kontrol akses berbasis peran
  components/         layout · sections · editorial · animation (GSAP) · ui · pwa · admin
  content/            konten kelembagaan resmi (dari dokumen profil)
  lib/                query, util Lexical, slug, URL aman, format
  migrations/         migrasi Postgres untuk production
public/               brand (logo resmi & lapisan emblem), icons, sw.js, og-default.png
scripts/              seed, Postgres lokal
tests/                unit · int · e2e
docs/                 DECISIONS, DEPLOYMENT, CMS_WORKFLOW, ARCHITECTURE, DESIGN_SYSTEM, PWA
```

## Deployment

Lihat [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) (Neon + Vercel Blob + Vercel, migrasi,
backup). Panduan pengelola konten: [docs/CMS_WORKFLOW.md](docs/CMS_WORKFLOW.md).

## Kredit aset

- Model tangan 3D `public/models/hand-right.glb`: *generic-hand* dari [WebXR Input Profiles](https://github.com/immersive-web/webxr-input-profiles) (W3C Immersive Web), lisensi [W3C Software and Document License](https://www.w3.org/Consortium/Legal/copyright-software) — lihat `public/models/LICENSE-hand.txt`.
- Tekstur intro `public/textures/*.webp` (meja, kertas, kulit, rak kitab): dibuat dengan Figma AI untuk Madras Institute.
- three.js (MIT).

## Catatan

- File di `Profile/` dan `Kajian/` (PDF & poster) sengaja **tidak** di-commit.
- Email (reset kata sandi) belum memiliki adapter — Payload menulis email ke log.
