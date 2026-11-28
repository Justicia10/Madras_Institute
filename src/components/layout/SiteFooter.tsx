import Image from 'next/image'
import Link from 'next/link'

import { MOTTO, SITE_TAGLINE } from '@/content/institution'
import { getSiteSettings, hasContactChannels, hasPublishedEvents } from '@/lib/queries'
import { sanitizeHref } from '@/lib/urls'

import { buildNavigation } from './navigation'

const PLATFORM_LABEL: Record<string, string> = {
  instagram: 'Instagram',
  youtube: 'YouTube',
  tiktok: 'TikTok',
  x: 'X',
  facebook: 'Facebook',
  telegram: 'Telegram',
  whatsapp: 'WhatsApp',
  other: 'Tautan',
}

export async function SiteFooter() {
  const [settings, hasEvents] = await Promise.all([
    getSiteSettings().catch(() => null),
    hasPublishedEvents().catch(() => false),
  ])
  const items = buildNavigation({ hasEvents, hasContact: hasContactChannels(settings) })
  const socials = (settings?.socialLinks ?? [])
    .map((s) => ({ ...s, href: sanitizeHref(s.url) }))
    .filter((s): s is typeof s & { href: string } => Boolean(s.href))

  return (
    <footer id="site-footer" className="relative overflow-hidden bg-night text-ivory">
      <div className="ruled-lines pointer-events-none absolute inset-0 opacity-30" aria-hidden />
      <div className="container-x relative grid gap-12 py-16 md:grid-cols-12 md:py-20">
        <div className="md:col-span-5">
          <Image
            src="/brand/logo-horizontal-light.png"
            alt="Madras Institute"
            width={240}
            height={82}
            className="h-12 w-auto"
          />
          <p className="mt-6 max-w-sm text-sm leading-relaxed text-ivory/65">{SITE_TAGLINE}.</p>
          <p lang="ar" dir="rtl" className="mt-8 text-right text-3xl text-gold md:text-left">
            {MOTTO.arabic}
          </p>
          <p className="mt-1 text-sm text-ivory/60">{MOTTO.translation}</p>
        </div>

        <nav aria-label="Navigasi footer" className="md:col-span-3 md:col-start-7">
          <h2 className="eyebrow text-gold">Jelajahi</h2>
          <ul className="mt-5 space-y-3 text-[0.95rem]">
            <li>
              <Link href="/" className="link-underline text-ivory/80 hover:text-ivory">
                Beranda
              </Link>
            </li>
            {items.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="link-underline text-ivory/80 hover:text-ivory">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="md:col-span-3">
          {(settings?.contactEmail || socials.length > 0) && (
            <>
              <h2 className="eyebrow text-gold">Terhubung</h2>
              <ul className="mt-5 space-y-3 text-[0.95rem]">
                {settings?.contactEmail && (
                  <li>
                    <a
                      href={`mailto:${settings.contactEmail}`}
                      className="link-underline break-all text-ivory/80 hover:text-ivory"
                    >
                      {settings.contactEmail}
                    </a>
                  </li>
                )}
                {socials.map((s) => (
                  <li key={s.id ?? s.href}>
                    <a
                      href={s.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="link-underline text-ivory/80 hover:text-ivory"
                    >
                      {s.label || PLATFORM_LABEL[s.platform] || 'Tautan'}
                      <span className="sr-only"> (membuka tab baru)</span>
                    </a>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </div>
      <div className="relative border-t border-white/10">
        <div className="container-x flex flex-col gap-2 py-6 text-xs text-ivory/50 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Madras Institute.</p>
          <p>Menjaga akar, menumbuhkan cabang.</p>
        </div>
      </div>
    </footer>
  )
}
