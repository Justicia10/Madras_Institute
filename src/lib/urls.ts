/** URL dasar situs, dibaca dari environment (tanpa garis miring di akhir). */
export function getSiteUrl(): string {
  const fromEnv =
    process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : '') ||
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : '')
  return (fromEnv || 'http://localhost:3000').replace(/\/+$/, '')
}

export function absoluteUrl(path = '/'): string {
  return `${getSiteUrl()}${path.startsWith('/') ? path : `/${path}`}`
}

const SAFE_PROTOCOLS = new Set(['http:', 'https:', 'mailto:', 'tel:'])

/**
 * Menyaring href dari konten CMS: hanya http(s), mailto, tel, path relatif,
 * dan anchor. Mengembalikan null bila berbahaya (mis. `javascript:`).
 */
export function sanitizeHref(href: unknown): string | null {
  if (typeof href !== 'string') return null
  const value = href.trim()
  if (!value) return null
  if (value.startsWith('#')) return value
  if (value.startsWith('/') && !value.startsWith('//')) return value
  try {
    const url = new URL(value)
    return SAFE_PROTOCOLS.has(url.protocol) ? url.toString() : null
  } catch {
    return null
  }
}

export function isExternalHref(href: string): boolean {
  return /^https?:\/\//i.test(href) && !href.startsWith(getSiteUrl())
}

/** Path internal yang aman untuk redirect (mencegah open redirect). */
export function safeInternalPath(path: unknown, fallback = '/'): string {
  if (typeof path !== 'string') return fallback
  if (!path.startsWith('/') || path.startsWith('//') || path.includes('\\')) return fallback
  return path
}
