import { describe, expect, it } from 'vitest'

import { buildNavigation } from '@/components/layout/navigation'
import { textToLexical } from '@/lib/lexical-builder'
import { estimateReadingTime, extractToc, headingId, lexicalToPlainText } from '@/lib/lexical'
import { isValidSlug, slugify } from '@/lib/slugify'
import { safeInternalPath, sanitizeHref } from '@/lib/urls'
import { validateHttpsUrl } from '@/lib/validators'

describe('slugify', () => {
  it('menangani transliterasi Arab-Latin', () => {
    expect(slugify('I’dad al-‘Ulama')).toBe('idad-al-ulama')
    expect(slugify('Dirāsah naṣṣiyyah')).toBe('dirasah-nassiyyah')
  })
  it('menghasilkan slug yang valid', () => {
    const slug = slugify('  Sebuah Nama, Sebuah Ikhtiar & Cita-Cita!  ')
    expect(slug).toBe('sebuah-nama-sebuah-ikhtiar-dan-cita-cita')
    expect(isValidSlug(slug)).toBe(true)
  })
  it('menolak slug tidak valid', () => {
    expect(isValidSlug('Huruf Besar')).toBe(false)
    expect(isValidSlug('-awal')).toBe(false)
    expect(isValidSlug('')).toBe(false)
  })
})

describe('lexical utils', () => {
  const doc = textToLexical(`Paragraf pertama dengan *miring*.\n\n## Bagian Satu\n\nIsi bagian.\n\n## Bagian Dua\n\n> Kutipan\n\n## Bagian Satu`)

  it('textToLexical membuat heading, quote, dan teks miring', () => {
    const types = doc.root.children.map((c) => c.type)
    expect(types).toEqual(['paragraph', 'heading', 'paragraph', 'heading', 'quote', 'heading'])
    const italic = doc.root.children[0].children.find((n) => n.text === 'miring')
    expect(italic?.format).toBe(2)
  })

  it('lexicalToPlainText menggabungkan teks', () => {
    const text = lexicalToPlainText(doc)
    expect(text).toContain('Paragraf pertama dengan miring.')
    expect(text).toContain('Kutipan')
  })

  it('extractToc membuat id unik untuk heading berulang', () => {
    const toc = extractToc(doc)
    expect(toc.map((t) => t.id)).toEqual(['bagian-satu', 'bagian-dua', 'bagian-satu-2'])
  })

  it('headingId stabil dan aman', () => {
    const used = new Map<string, number>()
    expect(headingId('Madras dalam Cahaya Al-Qur’an', used)).toBe('madras-dalam-cahaya-al-quran')
  })

  it('estimateReadingTime minimal 1 menit untuk teks pendek', () => {
    expect(estimateReadingTime('')).toBe(0)
    expect(estimateReadingTime('satu dua tiga')).toBe(1)
    expect(estimateReadingTime(Array(1000).fill('kata').join(' '))).toBe(5)
  })
})

describe('url safety', () => {
  it('sanitizeHref memblokir protokol berbahaya', () => {
    expect(sanitizeHref('javascript:alert(1)')).toBeNull()
    expect(sanitizeHref('data:text/html,hi')).toBeNull()
    expect(sanitizeHref('//evil.example')).toBeNull()
    expect(sanitizeHref('https://example.com/a')).toBe('https://example.com/a')
    expect(sanitizeHref('/tulisan')).toBe('/tulisan')
    expect(sanitizeHref('mailto:a@b.c')).toBe('mailto:a@b.c')
  })
  it('safeInternalPath mencegah open redirect', () => {
    expect(safeInternalPath('/tulisan/x')).toBe('/tulisan/x')
    expect(safeInternalPath('https://evil.example')).toBe('/')
    expect(safeInternalPath('//evil.example')).toBe('/')
    expect(safeInternalPath('/\\evil.example')).toBe('/')
  })
  it('validateHttpsUrl hanya menerima https', () => {
    expect(validateHttpsUrl('')).toBe(true)
    expect(validateHttpsUrl('https://instagram.com/x')).toBe(true)
    expect(validateHttpsUrl('http://instagram.com/x')).not.toBe(true)
    expect(validateHttpsUrl('bukan url')).not.toBe(true)
  })
})

describe('navigation', () => {
  it('menyembunyikan Kegiatan & Kontak bila belum ada data', () => {
    expect(buildNavigation({ hasEvents: false, hasContact: false }).map((i) => i.href)).toEqual([
      '/tentang',
      '/program',
      '/tulisan',
    ])
    expect(buildNavigation({ hasEvents: true, hasContact: true }).map((i) => i.href)).toContain('/kontak')
  })
})
