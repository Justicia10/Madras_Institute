import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { PreviewBanner } from '@/components/editorial/PreviewBanner'
import { RichText } from '@/components/editorial/RichText'
import { CmsImage } from '@/components/ui/CmsImage'
import { ArrowLink, PageHero } from '@/components/ui/primitives'
import { formatDateTime } from '@/lib/format'
import { getEventBySlug } from '@/lib/queries'
import { sanitizeHref } from '@/lib/urls'

export const revalidate = 300

type Params = Promise<{ slug: string }>

export async function generateStaticParams() {
  return []
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params
  const { event, isPreview } = await getEventBySlug(slug)
  if (!event) return { title: 'Kegiatan tidak ditemukan' }
  return {
    title: event.meta?.title || event.title,
    description: event.meta?.description || event.summary || undefined,
    alternates: { canonical: `/kegiatan/${event.slug}` },
    robots: isPreview ? { index: false, follow: false } : undefined,
  }
}

export default async function EventPage({ params }: { params: Params }) {
  const { slug } = await params
  const { event, isPreview } = await getEventBySlug(slug)
  if (!event) notFound()
  const infoHref = sanitizeHref(event.infoUrl)

  return (
    <>
      <PageHero eyebrow="Kegiatan" title={event.title} lead={event.summary || undefined}>
        <dl className="mt-10 grid gap-6 border-t border-white/10 pt-8 text-sm sm:grid-cols-3">
          <div>
            <dt className="text-ivory/50">Waktu</dt>
            <dd className="mt-1 text-ivory">
              <time dateTime={event.startsAt}>{formatDateTime(event.startsAt)}</time>
            </dd>
          </div>
          {event.location && (
            <div>
              <dt className="text-ivory/50">Tempat</dt>
              <dd className="mt-1 text-ivory">{event.location}</dd>
            </div>
          )}
          {event.speakers && event.speakers.length > 0 && (
            <div>
              <dt className="text-ivory/50">Pemantik</dt>
              <dd className="mt-1 text-ivory">
                {event.speakers.map((s) => (
                  <span key={s.id ?? s.name} className="block">
                    {s.name}
                    {s.role ? <span className="text-ivory/60"> — {s.role}</span> : null}
                  </span>
                ))}
              </dd>
            </div>
          )}
        </dl>
      </PageHero>
      <section className="bg-paper py-16 md:py-24">
        <div className="container-x grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            {event.body ? <RichText data={event.body} /> : null}
            {infoHref && (
              <p className="mt-10">
                <a href={infoHref} target="_blank" rel="noopener noreferrer" className="btn btn-ink">
                  Informasi lebih lanjut ↗
                </a>
              </p>
            )}
            <div className="mt-12">
              <ArrowLink href="/kegiatan">Semua kegiatan</ArrowLink>
            </div>
          </div>
          {event.coverImage && typeof event.coverImage === 'object' && (
            <div className="lg:col-span-4 lg:col-start-9">
              <CmsImage media={event.coverImage} size="card" sizes="(min-width:1024px) 30vw, 100vw" className="h-auto w-full rounded-sm" />
            </div>
          )}
        </div>
      </section>
      {isPreview && <PreviewBanner path={`/kegiatan/${event.slug}`} />}
    </>
  )
}
