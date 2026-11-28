import Link from 'next/link'

export default function NotFound() {
  return (
    <section className="grain relative flex min-h-[80svh] items-center overflow-hidden bg-night pt-[var(--header-h)] text-ivory">
      <p
        aria-hidden
        className="pointer-events-none absolute -right-6 bottom-0 select-none font-serif text-[clamp(10rem,30vw,24rem)] leading-none text-white/[0.04]"
      >
        404
      </p>
      <div className="container-x relative max-w-2xl py-20">
        <p className="eyebrow text-gold">Halaman tidak ditemukan</p>
        <h1 className="mt-6 font-serif text-5xl leading-tight md:text-6xl">Jejak ini telah terhapus — atau belum pernah ada.</h1>
        <p className="mt-6 text-lg leading-relaxed text-ivory/70">
          Alamat yang Anda tuju tidak tersedia. Mungkin tulisan telah dipindahkan atau tautannya keliru.
        </p>
        <div className="mt-10 flex flex-wrap gap-3">
          <Link href="/" className="btn btn-gold">
            Ke beranda
          </Link>
          <Link href="/tulisan" className="btn btn-ghost-light">
            Jelajahi tulisan
          </Link>
        </div>
      </div>
    </section>
  )
}
