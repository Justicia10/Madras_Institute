import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { PageHero } from '@/components/ui/primitives'
import { getSiteSettings, hasContactChannels } from '@/lib/queries'
import { sanitizeHref } from '@/lib/urls'

export const revalidate = 300

export const metadata: Metadata = {
  title: 'Kontak',
  description: 'Kanal komunikasi resmi Madras Institute.',
  alternates: { canonical: '/kontak' },
}

const PLATFORM_LABEL: Record<string, string> = {
  instagram: 'Instagram',
  youtube: 'YouTube',
  tiktok: 'TikTok',
  x: 'X / Twitter',
  facebook: 'Facebook',
  telegram: 'Telegram',
  whatsapp: 'WhatsApp',
  other: 'Tautan',
}

/** Hanya tampil bila kanal resmi sudah diisi di CMS (Pengaturan situs). */
export default async function ContactPage() {
  const settings = await getSiteSettings()
  if (!hasContactChannels(settings)) notFound()

  const socials = (settings.socialLinks ?? [])
    .map((s) => ({ ...s, href: sanitizeHref(s.url) }))
    .filter((s): s is typeof s & { href: string } => Boolean(s.href))

  return (
    <>
      <PageHero eyebrow="Kontak" title="Terhubung dengan Madras." lead={settings.contactNote || undefined} />
      <section className="bg-paper py-20 md:py-28">
        <div className="container-x grid gap-10 md:grid-cols-2">
          {settings.contactEmail && (
            <div className="border-t border-line pt-6">
              <h2 className="eyebrow text-gold-deep">Email</h2>
              <a
                href={`mailto:${settings.contactEmail}`}
                className="mt-4 block break-all font-serif text-3xl text-navy-deep underline decoration-gold decoration-1 underline-offset-8"
              >
                {settings.contactEmail}
              </a>
            </div>
          )}
          {socials.length > 0 && (
            <div className="border-t border-line pt-6">
              <h2 className="eyebrow text-gold-deep">Kanal resmi</h2>
              <ul className="mt-4 space-y-3">
                {socials.map((s) => (
                  <li key={s.id ?? s.href}>
                    <a
                      href={s.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex min-h-12 items-center justify-between border-b border-line py-3 text-lg text-navy-deep"
                    >
                      {s.label || PLATFORM_LABEL[s.platform] || 'Tautan'}
                      <span aria-hidden className="text-gold transition-transform group-hover:translate-x-1">
                        ↗
                      </span>
                      <span className="sr-only"> (membuka tab baru)</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </section>
    </>
  )
}
