# PWA

- **Manifest**: `src/app/manifest.ts` → `/manifest.webmanifest` (name, short_name, start_url `/`,
  scope `/`, display `standalone`, warna tema `#0A1420`, ikon 192/512 + maskable 512).
- **Ikon**: `public/icons/*` (emblem resmi di atas ivory), `apple-icon.png`, `icon.png`.
- **Service worker**: `public/sw.js`, didaftarkan oleh `ServiceWorkerRegister` hanya di
  production. Header `/sw.js`: `no-cache` agar pembaruan cepat; versi baru → `skipWaiting` +
  `clients.claim`, halaman dimuat ulang sekali saat controller berganti.

## Kebijakan cache

| Request | Strategi |
|---|---|
| `/admin*`, `/api*`, `/next*` (pratinjau), non-GET, lintas origin, RSC | **Tidak disentuh SW** |
| Navigasi halaman | Network-first → cache → `/offline` |
| `/_next/static/*`, font | Cache-first (nama file ber-hash) |
| Gambar (`/_next/image`, `/brand`, `/icons`) | Stale-while-revalidate, maks 80 entri |
| Respons `Cache-Control: private/no-store` atau dengan `Set-Cookie` | Tidak disimpan |

Draft mode menghasilkan `private, no-store` → halaman pratinjau tidak pernah tersimpan.
Ubah `VERSION` di `sw.js` untuk membuang cache lama secara paksa.

## Batasan

CMS, pencarian, dan halaman yang belum pernah dibuka membutuhkan koneksi. Tidak ada push
notification (non-goal MVP).
