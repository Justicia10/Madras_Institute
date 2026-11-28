import type { TocItem } from '@/lib/lexical'

/** Daftar isi otomatis — hanya untuk tulisan panjang (≥ 3 heading). */
export function TableOfContents({ items, variant }: { items: TocItem[]; variant: 'sidebar' | 'inline' }) {
  if (items.length < 3) return null
  const list = (
    <ol className="space-y-2.5 text-sm">
      {items.map((item) => (
        <li key={item.id} className={item.level === 3 ? 'pl-4' : ''}>
          <a href={`#${item.id}`} className="text-ink-soft transition-colors hover:text-navy">
            {item.text}
          </a>
        </li>
      ))}
    </ol>
  )
  if (variant === 'inline') {
    return (
      <details className="no-print mb-10 rounded-sm border border-line bg-ivory/60 p-5 lg:hidden">
        <summary className="cursor-pointer text-sm font-semibold text-navy">Daftar isi</summary>
        <div className="mt-4">{list}</div>
      </details>
    )
  }
  return (
    <nav aria-label="Daftar isi" className="no-print sticky top-[calc(var(--header-h)+2.5rem)] hidden lg:block">
      <p className="eyebrow text-gold-deep">Daftar isi</p>
      <div className="mt-5 border-l border-line pl-5">{list}</div>
    </nav>
  )
}
