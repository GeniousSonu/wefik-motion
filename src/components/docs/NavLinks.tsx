'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

const links = [
  { href: '/components', label: 'Components', active: (path: string) => path.startsWith('/components'), show: 'hidden md:inline' },
  { href: '/backgrounds', label: 'Backgrounds', active: (path: string) => path === '/backgrounds', show: 'hidden md:inline' },
  { href: '/docs/installation', label: 'Docs', active: (path: string) => path.startsWith('/docs') && path !== '/docs/changelog', show: 'hidden md:inline' },
  { href: '/docs/changelog', label: 'Changelog', active: (path: string) => path === '/docs/changelog', show: 'hidden lg:inline' },
]

export function NavLinks({ menu = false }: { menu?: boolean }) {
  const path = usePathname() ?? ''
  return links.map(({ href, label, active, show }) => (
    <Link key={href} href={href} aria-current={active(path) ? 'page' : undefined} className={`font-medium text-muted transition-colors hover:text-fg aria-[current=page]:text-fg ${menu ? 'rounded-lg px-3 py-2.5 hover:bg-raised aria-[current=page]:bg-raised' : show}`}>
      {label}
    </Link>
  ))
}
