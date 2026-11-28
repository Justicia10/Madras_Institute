import { expect, test } from '@playwright/test'

import { E2E } from './fixtures'

test.describe('PWA', () => {
  test('manifest valid dengan ikon 192 & 512', async ({ request }) => {
    const res = await request.get('/manifest.webmanifest')
    expect(res.ok()).toBeTruthy()
    const manifest = await res.json()
    expect(manifest.name).toBe('Madras Institute')
    expect(manifest.start_url).toBe('/')
    expect(manifest.display).toBe('standalone')
    const sizes = manifest.icons.map((i: { sizes: string }) => i.sizes)
    expect(sizes).toContain('192x192')
    expect(sizes).toContain('512x512')
    for (const icon of manifest.icons) expect((await request.get(icon.src)).ok()).toBeTruthy()
  })

  test('service worker terdaftar, offline fallback bekerja, admin tidak di-cache', async ({ page, context }) => {
    await page.addInitScript(() => sessionStorage.setItem('madras:intro', '1'))
    await page.goto('/')
    await page.evaluate(async () => {
      await navigator.serviceWorker.ready
    })
    // Muat ulang agar halaman dikendalikan service worker.
    await page.reload()
    await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller))).toBe(true)

    await page.goto(`/tulisan/${E2E.publishedSlug}`)
    await page.goto('/admin/login').catch(() => {})

    const cachedUrls = await page.evaluate(async () => {
      const urls: string[] = []
      for (const key of await caches.keys()) {
        const cache = await caches.open(key)
        for (const req of await cache.keys()) urls.push(new URL(req.url).pathname)
      }
      return urls
    })
    expect(cachedUrls).toContain('/offline')
    expect(cachedUrls.some((u) => u.startsWith('/admin') || u.startsWith('/api'))).toBe(false)

    await context.setOffline(true)
    // Halaman yang pernah dibuka tetap dapat dibaca.
    await page.goto(`/tulisan/${E2E.publishedSlug}`)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(E2E.publishedTitle)
    // Halaman yang belum pernah dibuka → fallback offline.
    await page.goto('/kegiatan-yang-belum-dibuka')
    await expect(page.getByRole('heading', { name: 'Anda sedang luring.' })).toBeVisible()
    await context.setOffline(false)
  })
})
