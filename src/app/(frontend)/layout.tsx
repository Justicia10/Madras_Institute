import type { Metadata, Viewport } from 'next'
import { Amiri, Newsreader, Plus_Jakarta_Sans } from 'next/font/google'
import type { ReactNode } from 'react'

import { SiteFooter } from '@/components/layout/SiteFooter'
import { SiteHeader } from '@/components/layout/SiteHeader'
import { ServiceWorkerRegister } from '@/components/pwa/ServiceWorkerRegister'
import { SITE_DESCRIPTION, SITE_NAME } from '@/content/institution'
import { getSiteUrl } from '@/lib/urls'

import './globals.css'

// subsets = yang di-preload saja; latin-ext (ā, ṣ, ḥ transliterasi) tetap tersedia
// lewat unicode-range dan dimuat hanya saat dibutuhkan (audit Des 2026 #3).
const newsreader = Newsreader({
  subsets: ['latin'],
  style: ['normal', 'italic'],
  variable: '--font-newsreader',
  display: 'swap',
})

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-jakarta',
  display: 'swap',
})

const amiri = Amiri({
  subsets: ['arabic'],
  weight: ['400'],
  variable: '--font-amiri',
  display: 'swap',
  preload: false,
})

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: `${SITE_NAME} — Menjaga akar, menumbuhkan cabang`,
    template: `%s — ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    locale: 'id_ID',
    siteName: SITE_NAME,
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
    images: [{ url: '/og-default.png', width: 1200, height: 630, alt: SITE_NAME }],
  },
  twitter: {
    card: 'summary_large_image',
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
    images: ['/og-default.png'],
  },
  appleWebApp: {
    capable: true,
    title: 'Madras',
    statusBarStyle: 'black-translucent',
  },
  formatDetection: { telephone: false },
}

export const viewport: Viewport = {
  themeColor: '#0a1420',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
}

/**
 * Menentukan sebelum paint apakah entrance scene diputar: hanya di beranda,
 * sekali per sesi, dan tidak untuk pengguna reduced-motion. Tanpa JavaScript,
 * atribut ini tidak pernah dipasang sehingga konten langsung terlihat.
 */
const INTRO_SCRIPT = `(function(){try{var d=document.documentElement;if(location.pathname!=='/')return;if(sessionStorage.getItem('madras:intro'))return;if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;d.setAttribute('data-intro','play');}catch(e){}})();`

export default function FrontendLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="id"
      className={`${newsreader.variable} ${jakarta.variable} ${amiri.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: INTRO_SCRIPT }} />
      </head>
      <body className="min-h-dvh">
        <a
          href="#main"
          className="sr-only z-[100] rounded bg-gold px-4 py-2 font-semibold text-night focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
        >
          Langsung ke konten
        </a>
        <SiteHeader />
        <main id="main" tabIndex={-1} className="outline-none">
          {children}
        </main>
        <SiteFooter />
        <ServiceWorkerRegister />
      </body>
    </html>
  )
}
