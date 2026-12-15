import Link from 'next/link'
import type { NavGroup } from '@/catalog/navigation'

export function Footer({ groups }: { groups: NavGroup[] }) {
  const guides = groups.filter((group) => group.id === 'start')
  const components = groups.filter((group) => group.id !== 'start').flatMap((group) => group.items)
  const link = 'text-muted transition-colors hover:text-fg'

  return (
    <footer className="border-t border-border py-12 text-sm">
      <div className="grid gap-10 md:grid-cols-[1.2fr_1fr_2fr]">
        <div className="space-y-2">
          <p className="font-display text-xl font-bold tracking-wide uppercase">Wefik Motion</p>
          <p className="max-w-xs text-muted">Animated React components you own.</p>
        </div>
        <nav aria-label="Guides" className="space-y-3">
          <p className="font-medium">Guides</p>
          <ul className="space-y-2">
            {guides.flatMap((group) => group.items).map((item) => (
              <li key={item.href}>
                <Link href={item.href} className={link}>
                  {item.title}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-label="All components" className="space-y-3">
          <p className="font-medium">Components</p>
          <ul className="grid gap-x-6 gap-y-2 sm:grid-cols-2">
            {components.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className={link}>
                  {item.title}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </footer>
  )
}
