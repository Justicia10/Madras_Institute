# Arsitektur

**Modular monolith** dalam satu aplikasi Next.js: situs publik, CMS Payload, dan REST API
berbagi satu proses dan satu database PostgreSQL.

```text
Browser ──► Vercel (Next.js 16, region sin1)
              ├─ (frontend)  Server Components → Payload Local API ──► Neon Postgres
              ├─ (payload)   /admin, /api/*  (Payload 3)            ──► Vercel Blob (media)
              └─ public/sw.js (service worker, cache publik saja)
```

## Data flow

- Halaman publik membaca data lewat **Payload Local API** di server (`src/lib/queries.ts`),
  selalu dengan `overrideAccess: false` sehingga aturan akses yang sama dengan REST berlaku.
- ISR (`revalidate = 300`) + `revalidatePath` dari hook `afterChange` koleksi.
- Draft hanya dibaca bila draft mode aktif **dan** user CMS terverifikasi dari cookie.

## Keamanan

- Akses berbasis peran di `src/access` (server-side, diuji di `tests/unit/access.test.ts` dan
  `tests/int`). Tidak ada pendaftaran publik; peran pertama otomatis Admin.
- Field sensitif (`role`, `active`, `authorProfile`, `linkedUser`) hanya dapat diubah Admin.
- Penulis: byline dipaksa ke profilnya, tidak dapat `publish`, hanya mengubah tulisannya.
- CORS/CSRF Payload dibatasi ke `NEXT_PUBLIC_SITE_URL`. Cookie `Secure` di production.
- Rich text dirender via konverter JSX resmi (tanpa HTML mentah); href disaring
  (`sanitizeHref`), JSON-LD di-escape.
- Upload: whitelist MIME gambar, 8 MB, nama file disanitasi, SVG ditolak.
- Header keamanan dasar di `next.config.ts`; `/admin` `Cache-Control: private, no-store`.

## Animasi

GSAP hanya dimuat oleh Client Components di `src/components/animation` (beranda, Tentang,
daftar tulisan). Artikel tidak memuat GSAP. Lihat [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md#gerak).

## PWA

Lihat [PWA_SPECIFICATION.md](PWA_SPECIFICATION.md).
