import { expect, test, type Page } from '@playwright/test'

import { E2E } from './fixtures'

const skipIntro = async (page: Page) => {
  await page.addInitScript(() => sessionStorage.setItem('madras:intro', '1'))
}

test.describe('Situs publik', () => {
  test('beranda terbuka dengan hero, pilar, dan motto', async ({ page }) => {
    await skipIntro(page)
    await page.goto('/')
    await expect(page).toHaveTitle('Madras Institute')
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Menjaga akar')
    await expect(page.getByRole('heading', { name: /Fondasi yang menopang/ })).toBeVisible()
    await expect(page.locator('#main section [lang="ar"]').filter({ hasText: 'بالعلم' }).first()).toBeVisible()
  })

  test('entrance scene tampil sekali dan dapat dilewati', async ({ page }) => {
    await page.goto('/')
    const skip = page.getByRole('button', { name: 'Lewati intro' })
    await expect(skip).toBeVisible()
    await skip.click()
    await expect(page.locator('html')).not.toHaveAttribute('data-intro', 'play')
    await page.reload()
    await expect(page.getByRole('button', { name: 'Lewati intro' })).toBeHidden()
  })

  test('entrance scene: tekan & tahan (mouse) mengisi tinta lalu masuk ke beranda', async ({ page }) => {
    await page.goto('/')
    const hold = page.getByRole('button', { name: /Tekan dan tahan/ })
    await expect(hold).toBeVisible()
    const box = (await hold.boundingBox())!
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
    await page.mouse.down()
    // Melepas terlalu cepat tidak membuka beranda.
    await page.waitForTimeout(600)
    await page.mouse.up()
    await expect(page.locator('html')).toHaveAttribute('data-intro', 'play')
    await page.mouse.down()
    await expect(page.locator('html')).not.toHaveAttribute('data-intro', 'play', { timeout: 10_000 })
    await page.mouse.up()
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  })

  test('entrance scene: tahan Spasi dengan keyboard juga bisa masuk', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByRole('button', { name: /Tekan dan tahan/ })).toBeFocused()
    await page.keyboard.down(' ')
    await expect(page.locator('html')).not.toHaveAttribute('data-intro', 'play', { timeout: 10_000 })
    await page.keyboard.up(' ')
  })

  test('navigasi desktop menuju halaman utama', async ({ page }) => {
    await skipIntro(page)
    await page.goto('/')
    const nav = page.getByRole('navigation', { name: 'Navigasi utama' })
    await nav.getByRole('link', { name: 'Tentang' }).click()
    await expect(page).toHaveURL(/\/tentang$/)
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Sebuah nama')
    await nav.getByRole('link', { name: 'Program' }).click()
    await expect(page.getByRole('heading', { name: 'Arabic Studies' })).toBeVisible()
    await nav.getByRole('link', { name: 'Tulisan' }).click()
    await expect(page).toHaveURL(/\/tulisan$/)
  })

  test('navigasi mobile dapat dibuka, dipakai, dan ditutup', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 })
    await skipIntro(page)
    await page.goto('/')
    await page.getByRole('button', { name: 'Buka menu' }).click()
    const mobileNav = page.getByRole('navigation', { name: 'Navigasi mobile' })
    await expect(mobileNav).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(mobileNav).toBeHidden()
    await page.getByRole('button', { name: 'Buka menu' }).click()
    await mobileNav.getByRole('link', { name: /Tulisan/ }).click()
    await expect(page).toHaveURL(/\/tulisan$/)
    await expect(mobileNav).toBeHidden()
  })

  test('daftar tulisan hanya menampilkan tulisan terbit', async ({ page }) => {
    await page.goto('/tulisan')
    await expect(page.getByRole('link', { name: E2E.publishedTitle }).first()).toBeVisible()
    await expect(page.getByText(E2E.draftTitle)).toHaveCount(0)
    await page.getByLabel('Cari tulisan').fill('Rahasia')
    await page.getByRole('button', { name: 'Terapkan' }).click()
    await expect(page.getByText('Tidak ada tulisan yang cocok.')).toBeVisible()
  })

  test('detail tulisan menampilkan penulis, tanggal, kategori, isi, dan daftar isi', async ({ page }) => {
    await page.goto(`/tulisan/${E2E.publishedSlug}`)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(E2E.publishedTitle)
    await expect(page.getByRole('link', { name: E2E.authorName }).first()).toBeVisible()
    await expect(page.locator('time').first()).toBeVisible()
    await expect(page.getByRole('navigation', { name: 'Remah roti' })).toContainText(E2E.categoryName)
    await expect(page.getByText('Paragraf pembuka tulisan uji.')).toBeVisible()
    await expect(page.getByRole('navigation', { name: 'Daftar isi' })).toBeVisible()
    await expect(page.getByRole('progressbar', { name: 'Progres membaca' })).toBeAttached()
    const jsonLd = await page.locator('script[type="application/ld+json"]').first().textContent()
    expect(jsonLd).toContain('BlogPosting')
  })

  test('draft tidak dapat dibuka pengunjung', async ({ page, request }) => {
    const res = await page.goto(`/tulisan/${E2E.draftSlug}`)
    expect(res?.status()).toBe(404)
    const api = await request.get(`/api/posts?where[slug][equals]=${E2E.draftSlug}`)
    const json = await api.json()
    expect(json.totalDocs).toBe(0)
  })

  test('reduced motion: tanpa intro, konten langsung terlihat', async ({ browser }) => {
    const context = await browser.newContext({ reducedMotion: 'reduce' })
    const page = await context.newPage()
    await page.goto('/')
    await expect(page.locator('html')).not.toHaveAttribute('data-intro', 'play')
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await expect(page.getByRole('heading', { name: /Fondasi yang menopang/ })).toBeVisible()
    await context.close()
  })

  test('tidak ada horizontal overflow di layar mobile', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 780 })
    await skipIntro(page)
    for (const path of ['/', '/tentang', '/program', '/tulisan', `/tulisan/${E2E.publishedSlug}`, '/nama-madras', `/penulis/${E2E.authorSlug}`]) {
      await page.goto(path)
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
      expect(overflow, `overflow di ${path}`).toBeLessThanOrEqual(0)
    }
  })

  test('404 bergaya situs untuk alamat tidak dikenal', async ({ page }) => {
    const res = await page.goto('/alamat/yang-tidak-ada')
    expect(res?.status()).toBe(404)
    await expect(page.getByText('Halaman tidak ditemukan')).toBeVisible()
  })

  test('robots & sitemap tersedia', async ({ request }) => {
    const robots = await request.get('/robots.txt')
    expect(await robots.text()).toContain('Disallow: /admin')
    const sitemap = await request.get('/sitemap.xml')
    const xml = await sitemap.text()
    expect(xml).toContain('/tulisan')
    expect(xml).not.toContain(E2E.draftSlug)
  })
})
