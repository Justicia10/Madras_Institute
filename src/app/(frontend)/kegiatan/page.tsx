import type { Metadata } from 'next'
import Link from 'next/link'

import { Reveal } from '@/components/animation/Reveal'
import { CmsImage } from '@/components/ui/CmsImage'
import { EmptyState, PageHero } from '@/components/ui/primitives'
import { formatDateTime } from '@/lib/format'
import { getEvents } from '@/lib/queries'
import { partitionEvents } from '@/lib/events'
import type { Event } from '@/payload-types'

export const revalidate = 300

export const metadata: Metadata = {
  title: 'Kegiatan',
  description: 'Kajian dan kegiatan Madras Institute yang diumumkan untuk publik.',
  alternates: { canonical: '/kegiatan' },
}

function EventRow({ event }: { event: Event }) {
  return (
    <article data-reveal className="group relative grid gap-6 border-t border-line py-10 md:grid-cols-12">
      <div className="md:col-span-3">
        <p className="text-sm font-semibold text-gold-deep">
          <time dateTime={event.startsAt}>{formatDateTime(event.startsAt)}</time>
        </p>
        {event.location && <p className="mt-1 text-sm text-ink-soft">{event.location}</p>}
      </div>
      <div className="md:col-span-6">
        <h3 className="font-serif text-3xl leading-tight text-navy-deep">
          <Link href={`/kegiatan/${event.slug}`} className="after:absolute after:inset-0 group-hover:underline group-hover:decoration-gold group-hover:underline-offset-4">
            {event.title}
          </Link>
        </h3>
        {event.summary && <p className="mt-3 leading-relaxed text-ink-soft">{event.summary}</p>}
      </div>
      {event.coverImage && typeof event.coverImage === 'object' && (
        <div className="relative aspect-[4/3] overflow-hidden rounded-sm md:col-span-3">
          <CmsImage media={event.coverImage} size="card" fill sizes="(min-width:768px) 22vw, 100vw" className="object-cover" />
        </div>
      )}
    </article>
  )
}

export default async function EventsPage() {
  const events = await getEvents()
  const { upcoming, past } = partitionEvents(events)

  return (
    <>
      <PageHero eyebrow="Kegiatan" title="Kajian dan pertemuan." lead="Kegiatan Madras yang diumumkan untuk publik." />
      <section className="bg-paper py-20 md:py-24">
        <div className="container-x space-y-20">
          {events.length === 0 && <EmptyState title="Belum ada kegiatan publik yang diumumkan." />}
          {upcoming.length > 0 && (
            <Reveal>
              <h2 data-reveal className="eyebrow text-gold-deep">
                Akan datang
              </h2>
              <div className="mt-6">
                {upcoming.map((e) => (
                  <EventRow key={e.id} event={e} />
                ))}
              </div>
            </Reveal>
          )}
          {past.length > 0 && (
            <Reveal>
              <h2 data-reveal className="eyebrow text-gold-deep">
                Telah berlangsung
              </h2>
              <div className="mt-6">
                {past.map((e) => (
                  <EventRow key={e.id} event={e} />
                ))}
              </div>
            </Reveal>
          )}
        </div>
      </section>
    </>
  )
}
