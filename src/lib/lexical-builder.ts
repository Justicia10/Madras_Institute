/**
 * Membangun state Lexical dari teks sederhana — dipakai skrip seed untuk
 * memasukkan dokumen resmi ke CMS agar tetap dapat disunting tim.
 *
 * Format masukan:
 *   ## Judul bagian       → heading h2
 *   > kutipan             → blockquote
 *   paragraf biasa        → paragraph (dipisah baris kosong)
 *   *miring*              → teks italic
 */

const IS_ITALIC = 2

type TextNode = {
  type: 'text'
  text: string
  format: number
  detail: 0
  mode: 'normal'
  style: ''
  version: 1
}

type ElementNode = {
  type: string
  tag?: string
  children: TextNode[]
  direction: 'ltr'
  format: ''
  indent: 0
  version: 1
  textFormat?: number
  textStyle?: string
}

export type LexicalState = {
  root: {
    type: 'root'
    children: ElementNode[]
    direction: 'ltr'
    format: ''
    indent: 0
    version: 1
  }
}

export function inlineNodes(text: string): TextNode[] {
  const nodes: TextNode[] = []
  const parts = text.split(/(\*[^*]+\*)/g).filter(Boolean)
  for (const part of parts) {
    const italic = part.length > 2 && part.startsWith('*') && part.endsWith('*')
    nodes.push({
      type: 'text',
      text: italic ? part.slice(1, -1) : part,
      format: italic ? IS_ITALIC : 0,
      detail: 0,
      mode: 'normal',
      style: '',
      version: 1,
    })
  }
  return nodes
}

export function textToLexical(source: string): LexicalState {
  const blocks = source
    .replace(/\r\n/g, '\n')
    .split(/\n\s*\n/)
    .map((b) => b.replace(/\s*\n\s*/g, ' ').trim())
    .filter(Boolean)

  const children: ElementNode[] = blocks.map((block) => {
    const base = { direction: 'ltr' as const, format: '' as const, indent: 0 as const, version: 1 as const }
    if (block.startsWith('## ')) {
      return { ...base, type: 'heading', tag: 'h2', children: inlineNodes(block.slice(3).trim()) }
    }
    if (block.startsWith('> ')) {
      return { ...base, type: 'quote', children: inlineNodes(block.slice(2).trim()) }
    }
    return { ...base, type: 'paragraph', textFormat: 0, textStyle: '', children: inlineNodes(block) }
  })

  return {
    root: { type: 'root', children, direction: 'ltr', format: '', indent: 0, version: 1 },
  }
}
