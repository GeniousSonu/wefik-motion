import Image from 'next/image'
import Link from 'next/link'
import { catalog } from '@/catalog/index'
import { guides } from '@/catalog/navigation'
import type { GithubRepo } from '@/lib/github'
import { GithubLink } from './GithubLink'
import { MobileMenu } from './MobileMenu'
import { NavLinks } from './NavLinks'
import { SearchDialog } from './SearchDialog'
import { ThemeToggle } from './ThemeToggle'

const items = [
  ...guides.map(([slug, title]) => ({ name: slug, title, description: 'Guide', category: 'start' as const, href: `/docs/${slug}` })),
  ...catalog.map(({ name, title, description, category }) => ({ name, title, description, category })),
]

export function Header({ github }: { github?: GithubRepo | null }) {
  return (
    <header className="sticky top-0 z-40 flex h-16 items-center gap-x-2 border-b border-border bg-bg/90 px-4 md:gap-x-8 backdrop-blur-md md:px-6">
      <Link href="/" className="flex items-center gap-2 font-display text-lg font-bold whitespace-nowrap md:text-xl uppercase tracking-wide">
        <Image src="/wefik-mark.png" alt="" width={30} height={17} unoptimized />
        Wefik Motion
      </Link>
      <nav aria-label="Main" className="flex grow items-center gap-2 text-sm md:gap-6">
        <NavLinks />
        <div data-tools className="ml-auto flex items-center rounded-xl border border-border bg-surface p-1">
          <ThemeToggle />
          <span data-divider aria-hidden="true" className="mx-1.5 h-5 w-px bg-fg/15" />
          <SearchDialog items={items} />
        </div>
        {github && (
          <span className="hidden md:inline-flex">
            <GithubLink repo={github} />
          </span>
        )}
        <MobileMenu github={github} />
      </nav>
    </header>
  )
}
