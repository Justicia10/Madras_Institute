/**
 * Utilitas ringan untuk membaca struktur Lexical (rich text Payload) tanpa
 * bergantung pada editor. Dipakai untuk menghitung waktu baca, teks pencarian,
 * dan daftar isi.
 */

export type LexicalNode = {
  type?: string
  text?: string
  tag?: string
  children?: LexicalNode[]
  [key: string]: unknown
}

export type LexicalRoot = {
  root?: LexicalNode
  [key: string]: unknown
} | null | undefined

const BLOCK_TYPES = new Set(['paragraph', 'heading', 'quote', 'listitem', 'list'])

/** Mengubah konten Lexical menjadi teks polos. */
export function lexicalToPlainText(data: LexicalRoot): string {
  if (!data?.root) return ''
  const parts: string[] = []

  const walk = (node: LexicalNode) => {
    if (typeof node.text === 'string') parts.push(node.text)
    if (node.type === 'linebreak') parts.push('\n')
    if (Array.isArray(node.children)) node.children.forEach(walk)
    if (node.type && BLOCK_TYPES.has(node.type)) parts.push('\n')
  }

  walk(data.root)
  return parts
    .join('')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{2,}/g, '\n')
    .trim()
}

export function countWords(text: string): number {
  const words = text.trim().split(/\s+/).filter(Boolean)
  return words.length
}

/** Estimasi waktu baca (menit), memakai ~200 kata/menit untuk teks reflektif. */
export function estimateReadingTime(text: string, wordsPerMinute = 200): number {
  const words = countWords(text)
  if (words === 0) return 0
  return Math.max(1, Math.round(words / wordsPerMinute))
}

export type TocItem = { id: string; text: string; level: 2 | 3 }

/** Membuat id anchor yang stabil dari teks heading. */
export function headingId(text: string, used: Map<string, number>): string {
  const base =
    text
      .normalize('NFKD')
      .replace(/[̀-ͯ]/g, '')
      .toLowerCase()
      .replace(/['’‘`ʿʾ]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 64) || 'bagian'
  const count = used.get(base) ?? 0
  used.set(base, count + 1)
  return count === 0 ? base : `${base}-${count + 1}`
}

const textOf = (node: LexicalNode): string =>
  typeof node.text === 'string'
    ? node.text
    : Array.isArray(node.children)
      ? node.children.map(textOf).join('')
      : ''

/** Mengambil heading h2/h3 tingkat atas untuk daftar isi. */
export function extractToc(data: LexicalRoot): TocItem[] {
  const children = data?.root?.children
  if (!Array.isArray(children)) return []
  const used = new Map<string, number>()
  const items: TocItem[] = []
  for (const node of children) {
    if (node.type !== 'heading') continue
    const text = textOf(node).trim()
    if (!text) continue
    const id = headingId(text, used)
    if (node.tag === 'h2' || node.tag === 'h3') {
      items.push({ id, text, level: node.tag === 'h2' ? 2 : 3 })
    }
  }
  return items
}

export { textOf as lexicalNodeText }
