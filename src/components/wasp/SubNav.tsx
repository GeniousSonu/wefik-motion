'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { WaspMini } from './brand/Mark'

const links = [
  ['/wasp/showcase', 'Showcase'],
  ['/wasp/studio', 'Studio'],
  ['/wasp/compare', 'Compare'],
  ['/docs/wasp/quick-start', 'Guides'],
  ['/wasp/brand', 'Brand'],
]

/** WASP's own row of links, under the site's header. */
export function SubNav() {
  const path = usePathname() ?? ''
  return (
    <nav aria-label="WEFIK WASP" className="border-b border-border">
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-4 px-4 sm:gap-5 md:px-8 min-[137.5rem]:max-w-[96rem]">
        <Link href="/wasp" aria-current={path === '/wasp' ? 'page' : undefined} className="flex min-h-11 shrink-0 items-center gap-2 font-display text-lg font-extrabold whitespace-nowrap uppercase">
          <WaspMini className="size-8" />
          <span className="max-sm:sr-only">WEFIK WASP</span>
        </Link>
        <div className="no-scrollbar flex min-w-0 grow gap-3 overflow-x-auto text-[0.8125rem] sm:gap-5 sm:text-sm sm:justify-end">
          {links.map(([href, label]) => (
            <Link key={href} href={href} aria-current={path === href ? 'page' : undefined} className="flex min-h-11 shrink-0 items-center font-medium text-muted transition-colors hover:text-fg aria-[current=page]:text-fg">
              {label}
            </Link>
          ))}
        </div>
      </div>
    </nav>
  )
}
