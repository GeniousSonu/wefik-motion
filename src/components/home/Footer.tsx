import Link from 'next/link'
import { componentHref } from '@/catalog/href'
import { catalog } from '@/catalog/index'
import { guides } from '@/catalog/navigation'
import { categories } from './categories'

const inCategory = (category: string) => catalog.filter((item) => item.category === category).slice(0, 8).map((item) => ({ href: componentHref(item), title: item.title }))

export function Footer() {
  const columns = [
    { label: 'Guides', items: guides.map(([slug, title]) => ({ href: `/docs/${slug}`, title: title as string })) },
    { label: 'Categories', items: categories.map(({ href, label }) => ({ href, title: label })) },
    { label: 'More', items: [{ href: '/wasp', title: 'WASP engine' }, { href: '/tools', title: 'Tools' }, { href: '/blocks', title: 'Blocks' }, { href: '/landing-pages', title: 'Landing pages' }] },
    { label: 'Backgrounds', items: inCategory('backgrounds') },
    { label: 'Scroll', items: inCategory('scroll') },
  ]

  return (
    <footer className="border-t border-border py-12 text-sm">
      <div className="grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-5">
        {columns.map((column) => (
          <nav key={column.label} aria-label={column.label} className="space-y-4">
            <p className="font-medium">{column.label}</p>
            <ul className="space-y-3">
              {column.items.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="text-muted transition-colors hover:text-fg">
                    {item.title}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <p className="mt-12 text-muted">Wefik Motion. Animated React components you own.</p>
      {/* The name as wide as the page, fading into it. Decoration: the line above already says it. */}
      <div aria-hidden="true" className="@container mt-10 select-none">
        <p className="bg-gradient-to-b from-fg to-fg/10 bg-clip-text text-center font-display text-[40cqw] leading-[0.85] font-extrabold whitespace-nowrap text-transparent uppercase">
          Wefik
        </p>
      </div>
    </footer>
  )
}
