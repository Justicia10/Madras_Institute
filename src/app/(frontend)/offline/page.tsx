import type { Metadata } from 'next'
import Link from 'next/link'

import { MOTTO } from '@/content/institution'

export const dynamic = 'force-static'

export const metadata: Metadata = {
  title: 'Sedang luring',
  robots: { index: false, follow: false },
}

/** Fallback service worker saat koneksi terputus. Tidak membaca database. */
export default function OfflinePage() {
  return (
    <section className="grain relative flex min-h-[100svh] items-center overflow-hidden bg-night pt-[var(--header-h)] text-ivory">
      <div aria-hidden className="ruled-lines pointer-events-none absolute inset-0 opacity-25" />
      <div className="container-x relative max-w-2xl py-20">
        <p className="eyebrow text-gold">Koneksi terputus</p>
        <h1 className="mt-6 font-serif text-5xl leading-tight md:text-6xl">Anda sedang luring.</h1>
        <p className="mt-6 text-lg leading-relaxed text-ivory/75">
          Halaman ini belum tersimpan di perangkat Anda. Halaman dan tulisan yang pernah Anda buka
          mungkin masih dapat dibaca. Konten baru, pencarian, dan CMS membutuhkan koneksi internet.
        </p>
        <div className="mt-10 flex flex-wrap gap-3">
          <Link href="/" className="btn btn-gold">
            Ke beranda
          </Link>
          <Link href="/tulisan" className="btn btn-ghost-light">
            Daftar tulisan
          </Link>
        </div>
        <p lang="ar" dir="rtl" className="mt-16 text-left text-2xl text-gold">
          {MOTTO.arabic}
        </p>
      </div>
    </section>
  )
}
