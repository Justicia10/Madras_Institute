'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

import type { NavItem } from './navigation'

export function NavLinks({ items }: { items: NavItem[] }) {
  const pathname = usePathname()
  return (
    <ul className="flex items-center gap-1">
      {items.map((item) => {
        const active = pathname === item.href || pathname.startsWith(`${item.href}/`)
        return (
          <li key={item.href}>
            <Link
              href={item.href}
              aria-current={active ? 'page' : undefined}
              className={[
                'relative rounded-full px-4 py-2 text-[0.92rem] font-medium tracking-wide transition-colors',
                active ? 'text-gold-soft' : 'text-ivory/80 hover:text-ivory',
              ].join(' ')}
            >
              {item.label}
              {active && (
                <span
                  aria-hidden
                  className="absolute inset-x-4 -bottom-0.5 h-px bg-gold"
                />
              )}
            </Link>
          </li>
        )
      })}
    </ul>
  )
}
