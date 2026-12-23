'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Icon } from './icons'

type NavItem = { href: string; label: string; icon: React.ComponentProps<typeof Icon>['name']; active: (path: string) => boolean }

const under = (href: string) => (path: string) => path === href || path.startsWith(`${href}/`)

/** One flat row, and the same list in the phone menu. Tools and landing pages are reached from the pages they belong to and the footer. */
const items: NavItem[] = [
  { href: '/components', label: 'Components', icon: 'components', active: under('/components') },
  { href: '/backgrounds', label: 'Backgrounds', icon: 'backgrounds', active: under('/backgrounds') },
  { href: '/blocks', label: 'Blocks', icon: 'blocks', active: (path) => under('/blocks')(path) || under('/landing-pages')(path) },
  { href: '/wasp', label: 'WASP', icon: 'wasp', active: under('/wasp') },
  { href: '/docs/introduction', label: 'Docs', icon: 'book', active: under('/docs') },
]

const itemClass = 'flex items-center gap-3 rounded-lg px-3 py-3 font-medium text-muted transition-colors hover:bg-raised hover:text-fg aria-[current=page]:bg-raised aria-[current=page]:text-fg'

function ItemLink({ item, path }: { item: NavItem; path: string }) {
  return (
    <Link href={item.href} aria-current={item.active(path) ? 'page' : undefined} className={itemClass}>
      <Icon name={item.icon} />
      <span className="grow whitespace-nowrap">{item.label}</span>
    </Link>
  )
}

/** The main links: a row in the header, or with `menu` a list for the phone drawer. */
export function NavLinks({ menu = false }: { menu?: boolean }) {
  const path = usePathname() ?? ''
  if (menu)
    return (
      <div className="flex flex-col gap-0.5 pb-3">
        {items.map((item) => (
          <ItemLink key={item.href} item={item} path={path} />
        ))}
      </div>
    )
  return (
    <div className="hidden items-center gap-4 md:flex lg:gap-6">
      {items.map((item) => (
        <Link key={item.href} href={item.href} aria-current={item.active(path) ? 'page' : undefined} className="rounded-lg py-2 font-medium text-muted transition-colors hover:text-fg aria-[current=page]:text-fg">
          {item.label}
        </Link>
      ))}
    </div>
  )
}
