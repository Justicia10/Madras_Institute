import Image from 'next/image'
import Link from 'next/link'

import { hasContactChannels, hasPublishedEvents, getSiteSettings } from '@/lib/queries'

import { HeaderShell } from './HeaderShell'
import { MobileNav } from './MobileNav'
import { buildNavigation } from './navigation'
import { NavLinks } from './NavLinks'

export async function SiteHeader() {
  const [hasEvents, settings] = await Promise.all([
    hasPublishedEvents().catch(() => false),
    getSiteSettings().catch(() => null),
  ])
  const items = buildNavigation({ hasEvents, hasContact: hasContactChannels(settings) })

  return (
    <HeaderShell>
      <div className="container-x flex h-[var(--header-h)] items-center justify-between gap-6">
        <Link
          href="/"
          className="relative -ml-1 flex shrink-0 items-center rounded-sm p-1"
          aria-label="Madras Institute — Beranda"
        >
          <Image
            src="/brand/logo-horizontal-light.png"
            alt="Madras Institute"
            width={240}
            height={82}
            preload
            className="h-9 w-auto sm:h-10"
          />
        </Link>
        <nav aria-label="Navigasi utama" className="hidden md:block">
          <NavLinks items={items} />
        </nav>
        <MobileNav items={items} />
      </div>
    </HeaderShell>
  )
}
