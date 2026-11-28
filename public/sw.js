/*
 * Service worker Madras Institute.
 *
 * Kebijakan cache (lihat docs/PWA_SPECIFICATION.md):
 * - /admin, /api, /next (pratinjau), dan request non-GET: TIDAK PERNAH di-cache.
 * - Aset statis ber-hash (/_next/static) & font: cache-first.
 * - Gambar (/_next/image, /brand, /icons, media): stale-while-revalidate, dibatasi.
 * - Halaman publik: network-first, fallback ke cache, lalu ke /offline.
 * - Respons dengan Cache-Control private/no-store (mis. draft mode) tidak disimpan.
 */
const VERSION = 'v1'
const STATIC_CACHE = `madras-static-${VERSION}`
const PAGE_CACHE = `madras-pages-${VERSION}`
const IMAGE_CACHE = `madras-images-${VERSION}`
const OFFLINE_URL = '/offline'
const PRECACHE = [OFFLINE_URL, '/brand/emblem.png', '/icons/icon-192.png']
const MAX_PAGES = 40
const MAX_IMAGES = 80

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(STATIC_CACHE)
      .then((cache) => cache.addAll(PRECACHE))
      .then(() => self.skipWaiting()),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith('madras-') && !key.endsWith(VERSION))
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  )
})

const isPrivatePath = (pathname) =>
  pathname.startsWith('/admin') || pathname.startsWith('/api') || pathname.startsWith('/next')

const isCacheable = (response) => {
  if (!response || !response.ok || response.type === 'opaque') return false
  const cc = (response.headers.get('Cache-Control') || '').toLowerCase()
  if (cc.includes('no-store') || cc.includes('private')) return false
  if (response.headers.has('Set-Cookie')) return false
  return true
}

async function trim(cacheName, max) {
  const cache = await caches.open(cacheName)
  const keys = await cache.keys()
  for (let i = 0; i < keys.length - max; i++) await cache.delete(keys[i])
}

async function networkFirstPage(request) {
  const cache = await caches.open(PAGE_CACHE)
  try {
    const response = await fetch(request)
    if (isCacheable(response)) {
      cache.put(request, response.clone()).then(() => trim(PAGE_CACHE, MAX_PAGES))
    }
    return response
  } catch {
    const cached = await cache.match(request, { ignoreVary: true })
    if (cached) return cached
    const offline = await caches.match(OFFLINE_URL)
    return offline || new Response('Anda sedang luring.', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
  }
}

async function cacheFirst(request) {
  const cached = await caches.match(request)
  if (cached) return cached
  const response = await fetch(request)
  if (isCacheable(response)) {
    const cache = await caches.open(STATIC_CACHE)
    cache.put(request, response.clone())
  }
  return response
}

async function staleWhileRevalidate(request) {
  const cache = await caches.open(IMAGE_CACHE)
  const cached = await cache.match(request)
  const network = fetch(request)
    .then((response) => {
      if (isCacheable(response)) {
        cache.put(request, response.clone()).then(() => trim(IMAGE_CACHE, MAX_IMAGES))
      }
      return response
    })
    .catch(() => cached)
  return cached || network
}

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET') return
  const url = new URL(request.url)
  if (url.origin !== self.location.origin) return
  if (isPrivatePath(url.pathname)) return
  // Request RSC/prefetch Next.js dibiarkan ke jaringan agar data selalu konsisten.
  if (request.headers.get('RSC') || url.searchParams.has('_rsc')) return

  if (request.mode === 'navigate') {
    event.respondWith(networkFirstPage(request))
    return
  }
  if (url.pathname.startsWith('/_next/static/') || request.destination === 'font') {
    event.respondWith(cacheFirst(request))
    return
  }
  if (
    request.destination === 'image' ||
    url.pathname.startsWith('/_next/image') ||
    url.pathname.startsWith('/brand/') ||
    url.pathname.startsWith('/icons/')
  ) {
    event.respondWith(staleWhileRevalidate(request))
  }
})
