'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useCallback, useEffect, useId, useRef, useState } from 'react'

import { MOTTO } from '@/content/institution'

import type { NavItem } from './navigation'

/**
 * Menu mobile layar penuh: tombol besar di area jempol, Escape menutup,
 * fokus dikembalikan ke tombol pembuka, dan konten di belakang `inert`.
 */
export function MobileNav({ items }: { items: NavItem[] }) {
  const pathname = usePathname()
  // Menu terikat pada path saat dibuka: berpindah halaman otomatis menutupnya.
  const [openedAt, setOpenedAt] = useState<string | null>(null)
  const open = openedAt === pathname
  const setOpen = useCallback(
    (next: boolean | ((prev: boolean) => boolean)) =>
      setOpenedAt((prevPath) => {
        const prev = prevPath === pathname
        const value = typeof next === 'function' ? next(prev) : next
        return value ? pathname : null
      }),
    [pathname],
  )
  const panelId = useId()
  const toggleRef = useRef<HTMLButtonElement>(null)
  const firstLinkRef = useRef<HTMLAnchorElement>(null)

  const close = useCallback(() => setOpen(false), [setOpen])

  useEffect(() => {
    const main = document.getElementById('main')
    const footer = document.querySelector('body > footer, #site-footer')
    if (open) {
      document.documentElement.style.overflow = 'hidden'
      main?.setAttribute('inert', '')
      footer?.setAttribute('inert', '')
      firstLinkRef.current?.focus()
      const onKey = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          setOpen(false)
          toggleRef.current?.focus()
        }
      }
      window.addEventListener('keydown', onKey)
      return () => {
        window.removeEventListener('keydown', onKey)
        document.documentElement.style.overflow = ''
        main?.removeAttribute('inert')
        footer?.removeAttribute('inert')
      }
    }
  }, [open, setOpen])

  return (
    <div className="md:hidden">
      <button
        ref={toggleRef}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((v) => !v)}
        className="relative z-[60] -mr-2 inline-flex h-12 w-12 items-center justify-center rounded-full text-ivory"
      >
        <span className="sr-only">{open ? 'Tutup menu' : 'Buka menu'}</span>
        <span aria-hidden className="relative block h-3.5 w-6">
          <span
            className={`absolute left-0 block h-px w-6 bg-current transition-transform duration-300 ${open ? 'top-1.5 rotate-45' : 'top-0'}`}
          />
          <span
            className={`absolute left-0 block h-px bg-current transition-all duration-300 ${open ? 'top-1.5 w-6 -rotate-45' : 'top-3 w-4'}`}
          />
        </span>
      </button>

      <div
        id={panelId}
        hidden={!open}
        className="fixed inset-0 z-[55] flex flex-col bg-night text-ivory"
      >
        <div className="ruled-lines pointer-events-none absolute inset-0 opacity-40" aria-hidden />
        <nav
          aria-label="Navigasi mobile"
          className="container-x relative mt-[var(--header-h)] flex flex-1 flex-col justify-end pb-[max(2rem,env(safe-area-inset-bottom))]"
        >
          <ul className="space-y-1">
            <li>
              <Link
                ref={firstLinkRef}
                href="/"
                onClick={close}
                aria-current={pathname === '/' ? 'page' : undefined}
                className="flex min-h-14 items-center border-b border-white/10 py-3 font-serif text-4xl"
              >
                Beranda
              </Link>
            </li>
            {items.map((item) => {
              const active = pathname === item.href || pathname.startsWith(`${item.href}/`)
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={close}
                    aria-current={active ? 'page' : undefined}
                    className={`flex min-h-14 items-center justify-between border-b border-white/10 py-3 font-serif text-4xl ${active ? 'text-gold-soft' : ''}`}
                  >
                    {item.label}
                    <span aria-hidden className="text-base text-gold">
                      →
                    </span>
                  </Link>
                </li>
              )
            })}
          </ul>
          <p lang="ar" dir="rtl" className="mt-10 text-2xl text-gold">
            {MOTTO.arabic}
          </p>
          <p className="mt-1 text-sm text-ivory/60">{MOTTO.translation}</p>
        </nav>
      </div>
    </div>
  )
}
