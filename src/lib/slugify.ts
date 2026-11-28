/**
 * Membuat slug URL yang aman dari teks bebas (termasuk transliterasi Arab-Latin
 * seperti "I'dad al-'Ulama" → "idad-al-ulama").
 */
export function slugify(input: string): string {
  return input
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '') // hapus diakritik (ā → a, ṣ → s)
    .toLowerCase()
    .replace(/['’‘`ʿʾ]/g, '') // apostrof & tanda 'ain/hamzah transliterasi
    .replace(/&/g, ' dan ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .replace(/-{2,}/g, '-')
    .slice(0, 96)
    .replace(/-+$/g, '')
}

export const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

export function isValidSlug(value: unknown): value is string {
  return typeof value === 'string' && SLUG_PATTERN.test(value)
}
