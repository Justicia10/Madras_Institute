import {
  type JSXConvertersFunction,
  RichText as LexicalRichText,
} from '@payloadcms/richtext-lexical/react'
import type { SerializedEditorState } from '@payloadcms/richtext-lexical/lexical'
import Image from 'next/image'
import type { ReactNode } from 'react'

import { headingId, lexicalNodeText, type LexicalNode } from '@/lib/lexical'
import { isExternalHref, sanitizeHref } from '@/lib/urls'
import type { Media } from '@/payload-types'

type Props = {
  data: unknown
  className?: string
}

const HEADING_TAGS = new Set(['h1', 'h2', 'h3', 'h4', 'h5', 'h6'])

/**
 * Renderer resmi Lexical (JSX, tanpa HTML mentah) dengan penyesuaian:
 * id heading untuk daftar isi, gambar via next/image, dan href yang disaring.
 */
export function RichText({ data, className = 'prose-madras' }: Props) {
  if (!data || typeof data !== 'object' || !('root' in data)) return null

  // Id heading dibuat berurutan, konsisten dengan extractToc().
  const used = new Map<string, number>()

  const converters: JSXConvertersFunction = ({ defaultConverters }) => ({
    ...defaultConverters,
    heading: ({ node, nodesToJSX }) => {
      const children = nodesToJSX({ nodes: node.children })
      const tag = HEADING_TAGS.has(node.tag) ? node.tag : 'h2'
      // h1 di isi tulisan diturunkan menjadi h2 agar hanya ada satu h1 per halaman.
      const Tag = (tag === 'h1' ? 'h2' : tag) as 'h2'
      const text = lexicalNodeText(node as unknown as LexicalNode).trim()
      const id = text ? headingId(text, used) : undefined
      return <Tag id={id}>{children}</Tag>
    },
    link: ({ node, nodesToJSX }) => {
      const children = nodesToJSX({ nodes: node.children })
      const fields = node.fields as { url?: string; newTab?: boolean; linkType?: string; doc?: unknown }
      let raw = fields.url
      if (fields.linkType === 'internal') {
        const doc = (fields.doc as { relationTo?: string; value?: { slug?: string } } | undefined) ?? {}
        const slug = doc.value?.slug
        raw = slug ? (doc.relationTo === 'posts' ? `/tulisan/${slug}` : `/${slug}`) : undefined
      }
      const href = sanitizeHref(raw)
      if (!href) return <span>{children}</span>
      const external = isExternalHref(href)
      const newTab = fields.newTab || external
      return (
        <a href={href} target={newTab ? '_blank' : undefined} rel={newTab ? 'noopener noreferrer' : undefined}>
          {children}
        </a>
      )
    },
    autolink: ({ node, nodesToJSX }) => {
      const children = nodesToJSX({ nodes: node.children })
      const href = sanitizeHref((node.fields as { url?: string }).url)
      if (!href) return <span>{children}</span>
      return (
        <a href={href} target="_blank" rel="noopener noreferrer">
          {children}
        </a>
      )
    },
    upload: ({ node }) => {
      const value = (node as { value?: unknown }).value
      if (!value || typeof value !== 'object') return null
      const media = value as Media
      if (!media.url || !media.mimeType?.startsWith('image')) return null
      const variant = media.sizes?.wide?.url ? media.sizes.wide : null
      const src = variant?.url || media.url
      const width = variant?.width || media.width || 1600
      const height = variant?.height || media.height || 1000
      const caption: ReactNode = media.caption || media.credit
      return (
        <figure className="my-10">
          <Image
            src={src}
            alt={media.alt || ''}
            width={width}
            height={height}
            sizes="(min-width: 768px) 40rem, 100vw"
            className="h-auto w-full rounded"
          />
          {caption ? (
            <figcaption>
              {media.caption}
              {media.caption && media.credit ? ' — ' : ''}
              {media.credit}
            </figcaption>
          ) : null}
        </figure>
      )
    },
  })

  return (
    <LexicalRichText
      data={data as SerializedEditorState}
      converters={converters}
      className={className}
    />
  )
}
