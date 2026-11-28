import Link from 'next/link'

type Props = {
  page: number
  totalPages: number
  basePath: string
  params?: Record<string, string | undefined>
}

function hrefFor(basePath: string, params: Record<string, string | undefined>, page: number) {
  const search = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) if (value) search.set(key, value)
  if (page > 1) search.set('halaman', String(page))
  const qs = search.toString()
  return qs ? `${basePath}?${qs}` : basePath
}

/** Paginasi berbasis URL (dapat dibagikan & aksesibel tanpa JavaScript). */
export function Pagination({ page, totalPages, basePath, params = {} }: Props) {
  if (totalPages <= 1) return null
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1).filter(
    (p) => p === 1 || p === totalPages || Math.abs(p - page) <= 1,
  )
  return (
    <nav aria-label="Halaman daftar tulisan" className="mt-16 flex items-center justify-between gap-4 border-t border-line pt-8">
      {page > 1 ? (
        <Link href={hrefFor(basePath, params, page - 1)} rel="prev" className="btn btn-outline">
          ← Sebelumnya
        </Link>
      ) : (
        <span />
      )}
      <ol className="hidden items-center gap-1 sm:flex">
        {pages.map((p, i) => (
          <li key={p} className="flex items-center">
            {i > 0 && pages[i - 1] !== p - 1 && <span className="px-2 text-ink-soft">…</span>}
            <Link
              href={hrefFor(basePath, params, p)}
              aria-current={p === page ? 'page' : undefined}
              className={`inline-flex h-11 min-w-11 items-center justify-center rounded-full px-3 text-sm ${p === page ? 'bg-navy text-ivory' : 'text-ink hover:bg-ivory'}`}
            >
              {p}
            </Link>
          </li>
        ))}
      </ol>
      <p className="text-sm text-ink-soft sm:hidden">
        {page} / {totalPages}
      </p>
      {page < totalPages ? (
        <Link href={hrefFor(basePath, params, page + 1)} rel="next" className="btn btn-outline">
          Berikutnya →
        </Link>
      ) : (
        <span />
      )}
    </nav>
  )
}
