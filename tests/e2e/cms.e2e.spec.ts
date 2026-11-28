import { expect, test, type APIRequestContext } from '@playwright/test'

import { E2E, readCredentials } from './fixtures'

/** Login via REST API dan kembalikan header Authorization JWT. */
async function authHeader(request: APIRequestContext, email: string, password: string) {
  const res = await request.post('/api/users/login', { data: { email, password } })
  expect(res.ok(), `login ${email}`).toBeTruthy()
  const { token } = await res.json()
  return { Authorization: `JWT ${token}` }
}

// PNG 1×1 untuk uji unggah.
const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
  'base64',
)

test.describe('CMS & otorisasi', () => {
  test('admin dapat masuk ke dashboard CMS', async ({ page }) => {
    const { admin } = readCredentials()
    await page.goto('/admin/login')
    await page.locator('#field-email').fill(admin.email)
    await page.locator('#field-password').fill(admin.password)
    await page.locator('button[type="submit"]').click()
    await page.waitForURL(/\/admin$/)
    await expect(page.getByText('Tulisan').first()).toBeVisible()
  })

  test('tidak ada pendaftaran publik', async ({ request }) => {
    const res = await request.post('/api/users', {
      data: { email: `publik${E2E.emailDomain}`, password: 'abcdefgh123', name: 'Publik', role: 'admin' },
    })
    expect(res.status()).toBe(403)
  })

  test('penulis tidak dapat mengubah tulisan penulis lain', async ({ request }) => {
    const { author, otherDraftId } = readCredentials()
    const headers = await authHeader(request, author.email, author.password)
    const res = await request.patch(`/api/posts/${otherDraftId}?draft=true`, { headers, data: { title: 'Dibajak' } })
    expect([403, 404]).toContain(res.status())
    const list = await request.get(`/api/posts?draft=true&where[id][equals]=${otherDraftId}`, { headers })
    expect((await list.json()).totalDocs).toBe(0)
  })

  test('penulis tidak dapat menerbitkan, editor dapat menulis & menerbitkan', async ({ request }) => {
    const { author, editor } = readCredentials()
    const content = {
      root: {
        type: 'root', version: 1, direction: 'ltr', format: '', indent: 0,
        children: [{ type: 'paragraph', version: 1, direction: 'ltr', format: '', indent: 0, textFormat: 0, textStyle: '',
          children: [{ type: 'text', text: 'Isi dari uji API.', format: 0, detail: 0, mode: 'normal', style: '', version: 1 }] }],
      },
    }
    const authorHeaders = await authHeader(request, author.email, author.password)
    const denied = await request.post('/api/posts', {
      headers: authorHeaders,
      data: { title: 'Coba Terbit Penulis', content, _status: 'published' },
    })
    expect(denied.status()).toBe(403)

    const editorHeaders = await authHeader(request, editor.email, editor.password)
    const authors = await request.get(`/api/authors?where[slug][equals]=${E2E.authorSlug}`, { headers: editorHeaders })
    const authorId = (await authors.json()).docs[0].id
    const created = await request.post('/api/posts?draft=true', {
      headers: editorHeaders,
      data: { title: 'Tulisan Editor E2E', content, author: authorId, _status: 'draft' },
    })
    expect(created.ok()).toBeTruthy()
    const { doc } = await created.json()
    const published = await request.patch(`/api/posts/${doc.id}`, {
      headers: editorHeaders,
      data: { _status: 'published' },
    })
    expect(published.ok()).toBeTruthy()
    const pub = await request.get(`/api/posts?where[slug][equals]=${doc.slug}`)
    expect((await pub.json()).totalDocs).toBe(1)
  })

  test('editor dapat pratinjau draft di situs', async ({ page }) => {
    const { editor } = readCredentials()
    await page.goto('/admin/login')
    await page.locator('#field-email').fill(editor.email)
    await page.locator('#field-password').fill(editor.password)
    await page.locator('button[type="submit"]').click()
    await page.waitForURL(/\/admin$/)
    await page.goto(`/next/preview?path=${encodeURIComponent(`/tulisan/${E2E.draftSlug}`)}`)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(E2E.draftTitle)
    await expect(page.getByText('Mode pratinjau')).toBeVisible()
    await page.getByRole('button', { name: 'Keluar pratinjau' }).click()
    await expect(page.getByText('Halaman tidak ditemukan')).toBeVisible()
  })

  test('pratinjau ditolak tanpa login', async ({ request }) => {
    const res = await request.get(`/next/preview?path=/tulisan/${E2E.draftSlug}`, { maxRedirects: 0 })
    expect(res.status()).toBe(403)
  })

  test('unggah media berfungsi dan file dapat diakses', async ({ request }) => {
    const { editor } = readCredentials()
    const headers = await authHeader(request, editor.email, editor.password)
    const res = await request.post('/api/media', {
      headers,
      multipart: {
        file: { name: 'Gambar Uji.png', mimeType: 'image/png', buffer: PNG },
        _payload: JSON.stringify({ alt: 'Gambar uji otomatis' }),
      },
    })
    expect(res.ok(), await res.text()).toBeTruthy()
    const { doc } = await res.json()
    expect(doc.filename).toMatch(/^gambar-uji/)
    const file = await request.get(doc.url)
    expect(file.ok()).toBeTruthy()
  })

  test('unggahan non-gambar ditolak', async ({ request }) => {
    const { editor } = readCredentials()
    const headers = await authHeader(request, editor.email, editor.password)
    const res = await request.post('/api/media', {
      headers,
      multipart: {
        file: { name: 'skrip.svg', mimeType: 'image/svg+xml', buffer: Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>') },
        _payload: JSON.stringify({ alt: 'svg' }),
      },
    })
    expect(res.ok()).toBeFalsy()
  })
})
