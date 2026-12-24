import Link from 'next/link'
import { guides } from '@/catalog/navigation'
import { siteUrl } from '@/lib/seo'
import { Logo } from './Logo'
import { MobileMenu } from './MobileMenu'
import { NavLinks } from './NavLinks'
import { SearchDialog } from './SearchDialog'
import { ThemeToggle } from './ThemeToggle'

// The guides are there at once; the rest of the library arrives when the box is first opened.
const items = guides.map(([slug, title, description]) => ({ name: slug, title, description, category: 'start' as const, href: `/docs/${slug}` }))

export function Header() {
  return (
    <header className="sticky top-0 z-40 flex h-16 items-center gap-x-2 border-b border-border bg-bg/90 px-4 md:gap-x-5 lg:gap-x-8 backdrop-blur-md md:px-6">
      <Link href="/" className="flex items-center gap-2 font-display text-lg font-bold whitespace-nowrap md:text-xl uppercase tracking-wide">
        <Logo className="size-7 text-accent" />
        Wefik Motion
      </Link>
      <nav aria-label="Main" className="flex grow items-center gap-2 text-sm md:gap-4 lg:gap-6">
        <NavLinks />
        <div data-tools className="ml-auto flex items-center rounded-xl border border-border bg-surface p-1">
          <ThemeToggle />
          <span data-divider aria-hidden="true" className="mx-1.5 h-5 w-px bg-fg/15" />
          <SearchDialog items={items} source="/search.json" base={siteUrl()} />
        </div>
        <MobileMenu />
      </nav>
    </header>
  )
}
