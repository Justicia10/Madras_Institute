/** URL dasar situs, dibaca dari environment (tanpa garis miring di akhir). */
export function getSiteUrl(): string {
  const env = process.env
  const https = (host?: string) => (host ? `https://${host}` : '')
  // Preview: pakai alamat branch/deployment itu sendiri, bukan domain production,
  // agar login CMS (CORS/CSRF Payload) berfungsi di URL preview.
  const fromEnv =
    env.VERCEL_ENV === 'preview'
      ? https(env.VERCEL_BRANCH_URL) || https(env.VERCEL_URL)
      : env.NEXT_PUBLIC_SITE_URL || https(env.VERCEL_PROJECT_PRODUCTION_URL) || https(env.VERCEL_URL)
  return (fromEnv || 'http://localhost:3000').replace(/\/+$/, '')
}

/** Origin yang boleh memakai cookie CMS (CORS/CSRF): alamat situs + alamat deployment ini. */
export function getAllowedOrigins(): string[] {
  const hosts = [process.env.VERCEL_URL, process.env.VERCEL_BRANCH_URL]
    .filter((h): h is string => Boolean(h))
    .map((h) => `https://${h}`)
  return Array.from(new Set([getSiteUrl(), ...hosts]))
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
