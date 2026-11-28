export type NavItem = { href: string; label: string }

/** Navigasi utama. Kegiatan & Kontak hanya tampil bila datanya sudah ada. */
export function buildNavigation(opts: { hasEvents: boolean; hasContact: boolean }): NavItem[] {
  const items: NavItem[] = [
    { href: '/tentang', label: 'Tentang' },
    { href: '/program', label: 'Program' },
    { href: '/tulisan', label: 'Tulisan' },
  ]
  if (opts.hasEvents) items.push({ href: '/kegiatan', label: 'Kegiatan' })
  if (opts.hasContact) items.push({ href: '/kontak', label: 'Kontak' })
  return items
}
