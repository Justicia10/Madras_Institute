import Link from 'next/link'
import type { ReactNode } from 'react'

export function SectionIntro({
  eyebrow,
  title,
  lead,
  tone = 'light',
  id,
  align = 'left',
}: {
  eyebrow: string
  title: ReactNode
  lead?: ReactNode
  tone?: 'light' | 'dark'
  id?: string
  align?: 'left' | 'center'
}) {
  const dark = tone === 'dark'
  return (
    <div className={align === 'center' ? 'mx-auto max-w-3xl text-center' : 'max-w-3xl'}>
      <p data-reveal className={`eyebrow ${dark ? 'text-gold' : 'text-gold-deep'}`}>
        {eyebrow}
      </p>
      <h2
        id={id}
        data-reveal
        className={`mt-5 font-serif text-[length:var(--text-headline)] leading-[var(--text-headline--line-height)] ${dark ? 'text-ivory' : 'text-navy-deep'}`}
      >
        {title}
      </h2>
      {lead && (
        <p data-reveal className={`mt-6 text-[1.05rem] leading-relaxed ${dark ? 'text-ivory/70' : 'text-ink-soft'}`}>
          {lead}
        </p>
      )}
    </div>
  )
}

export function PageHero({
  eyebrow,
  title,
  lead,
  children,
}: {
  eyebrow: string
  title: ReactNode
  lead?: ReactNode
  children?: ReactNode
}) {
  return (
    <section className="grain relative overflow-hidden bg-night pb-16 pt-[calc(var(--header-h)+4rem)] text-ivory md:pb-24 md:pt-[calc(var(--header-h)+6rem)]">
      <div aria-hidden className="ruled-lines pointer-events-none absolute inset-0 opacity-25" />
      <div
        aria-hidden
        className="pointer-events-none absolute -right-40 -top-40 h-[32rem] w-[32rem] rounded-full bg-navy/50 blur-[120px]"
      />
      <div className="container-x relative">
        <p className="eyebrow text-gold">{eyebrow}</p>
        <h1 className="mt-6 max-w-4xl font-serif text-[length:var(--text-headline)] leading-[1.04] text-ivory">
          {title}
        </h1>
        {lead && <p className="mt-6 max-w-2xl text-lg leading-relaxed text-ivory/70">{lead}</p>}
        {children}
      </div>
    </section>
  )
}

export function EmptyState({
  title,
  children,
  action,
}: {
  title: string
  children?: ReactNode
  action?: { href: string; label: string }
}) {
  return (
    <div className="rounded-sm border border-dashed border-line bg-ivory/50 px-6 py-14 text-center">
      <span aria-hidden className="mx-auto block h-2 w-2 rounded-full bg-gold" />
      <p className="mt-5 font-serif text-2xl text-navy-deep">{title}</p>
      {children && <div className="mx-auto mt-3 max-w-md text-ink-soft">{children}</div>}
      {action && (
        <Link href={action.href} className="btn btn-outline mt-8">
          {action.label}
        </Link>
      )}
    </div>
  )
}

export function ArrowLink({ href, children, tone = 'light' }: { href: string; children: ReactNode; tone?: 'light' | 'dark' }) {
  return (
    <Link
      href={href}
      className={`group inline-flex items-center gap-3 text-sm font-semibold tracking-wide ${tone === 'dark' ? 'text-gold-soft' : 'text-navy'}`}
    >
      <span className="link-underline">{children}</span>
      <span aria-hidden className="transition-transform duration-300 group-hover:translate-x-1">
        →
      </span>
    </Link>
  )
}

export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      // JSON.stringify + escape '<' mencegah penutupan tag script dari data CMS.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }}
    />
  )
}
