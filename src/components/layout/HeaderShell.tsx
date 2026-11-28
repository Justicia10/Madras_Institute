'use client'

import { usePathname } from 'next/navigation'
import { useEffect, useState, type ReactNode } from 'react'

/**
 * Header selalu gelap (agar logo resmi versi teks putih terbaca). Di atas hero
 * beranda header transparan, lalu menjadi solid setelah halaman digulir.
 */
export function HeaderShell({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  const isHome = pathname === '/'
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    let frame = 0
    const update = () => {
      frame = 0
      setScrolled(window.scrollY > 24)
    }
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      if (frame) window.cancelAnimationFrame(frame)
    }
  }, [])

  const solid = !isHome || scrolled

  return (
    <header
      data-solid={solid}
      className={[
        'fixed inset-x-0 top-0 z-50 text-ivory transition-[background-color,box-shadow,border-color] duration-500',
        solid
          ? 'border-b border-white/5 bg-night/95 shadow-[0_10px_30px_-20px_rgba(0,0,0,0.6)]'
          : 'border-b border-transparent bg-transparent',
      ].join(' ')}
    >
      {children}
    </header>
  )
}
