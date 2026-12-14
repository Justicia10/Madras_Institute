# Design system — Hybrid Editorial × Cinematic

## Warna (token Tailwind di `src/app/(frontend)/globals.css`)

| Token | Hex | Pakai untuk |
|---|---|---|
| `gold` | `#BB9436` | Aksen, garis, angka, teks besar di latar gelap (sampling logo resmi) |
| `gold-soft` | `#D6BD7F` | Aksen teks di latar gelap |
| `gold-deep` | `#7A5C18` | Teks emas kecil di latar terang (5,5:1 di ivory, AA) |
| `navy` / `navy-deep` | `#06325C` / `#04223F` | Judul, tombol, section gelap (sampling logo resmi) |
| `night` / `night-soft` | `#0A1420` / `#121F30` | Header, hero, footer, section sinematik |
| `ivory` / `paper` | `#F4F0E6` / `#FBF8F1` | Section terang & latar baca |
| `ink` / `ink-soft` | `#18212B` / `#46505C` | Teks utama & sekunder |
| `line` | `#DDD5C3` | Garis pemisah |

Section terang/gelap berselang secara naratif: hero (night) → filosofi (ivory) → dua semangat
(paper) → pilar (navy-deep) → program (paper) → tulisan (ivory) → motto (night).

## Tipografi

- **Newsreader** — display & isi artikel (`font-serif`).
- **Plus Jakarta Sans** — UI, navigasi, metadata (`font-sans`).
- **Amiri** — teks Arab (`font-arabic`, otomatis untuk `[lang="ar"]`).
- Skala fluid: `--text-display`, `--text-headline`; isi artikel `.prose-madras` ±40rem per baris.

## Ornamen bermakna

- `.ruled-lines` — garis halaman kitab (ngaderes: kitab dibaca hingga lusuh).
- Kaligrafi samar **دَرَسَ** (akar kata *darasa*) di hero.
- Garis emas tipis — "garis presisi" (itqan) dari filosofi logo.
- Emblem resmi di hero; ilustrasi tangan-pena orisinal di entrance scene (tanpa wajah).

## Komponen

`SectionIntro`, `PageHero`, `EmptyState`, `ArrowLink`, `FeaturePostCard`, `PostCard`,
`CompactPostItem`, `Pagination`, `TableOfContents`, `ReadingProgress`, `ShareActions`,
`PreviewBanner`, `CmsImage`, `RichText`. Tombol: `.btn` + `.btn-gold|btn-ink|btn-outline|btn-ghost-light`.

## Gerak

| Pola | Komponen | Catatan |
|---|---|---|
| Entrance scene | `IntroScene` + `intro3d/scene.ts` (cadangan: `WritingHand` SVG) | Beranda saja, sekali per sesi. Adegan 3D meja belajar dengan lampu hangat & bayangan; tangan 3D menulis bahasa Arab kanan→kiri di kertas. **Tekan & tahan** (mouse/sentuh/Spasi/Enter) mempercepat tulisan & mengisi meteran TINTA (2,6 dtk, berbasis waktu nyata); lepas → turun. Penuh → tangan terangkat, kamera menyelam ke motto → beranda. "Lewati intro" & Escape; pengaman CSS 6 dtk bila JS gagal |
| Layered parallax | `HeroMotion` + `data-depth` | Scrub native, amplitudo 220/140/70 px (desktop/tablet/mobile), kaligrafi hanya desktop |
| Scroll text reveal | `ScrubText` | Pin hanya di desktop ≥1024 px; mobile scrub ringan |
| Staggered/line/image reveal | `Reveal` + `data-reveal` | `once`, transform/opacity/clip-path |

Semua memakai `gsap.matchMedia()` + `revert()` saat unmount. `prefers-reduced-motion: reduce`
→ tidak ada intro, parallax, pin, atau reveal; konten selalu ada di DOM.
