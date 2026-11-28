'use client'

import Link from 'next/link'
import { useEffect } from 'react'

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <section className="flex min-h-[80svh] items-center bg-paper pt-[var(--header-h)]">
      <div className="container-x max-w-2xl py-20">
        <p className="eyebrow text-gold-deep">Terjadi kendala</p>
        <h1 className="mt-6 font-serif text-5xl leading-tight text-navy-deep">Halaman ini gagal dimuat.</h1>
        <p className="mt-6 text-lg leading-relaxed text-ink-soft">
          Silakan coba lagi beberapa saat. Bila masalah berlanjut, kemungkinan sedang ada pemeliharaan.
        </p>
        {error.digest && <p className="mt-4 text-xs text-ink-soft">Kode: {error.digest}</p>}
        <div className="mt-10 flex flex-wrap gap-3">
          <button type="button" onClick={reset} className="btn btn-ink">
            Coba lagi
          </button>
          <Link href="/" className="btn btn-outline">
            Ke beranda
          </Link>
        </div>
      </div>
    </section>
  )
}
