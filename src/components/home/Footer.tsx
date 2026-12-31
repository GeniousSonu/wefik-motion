import Link from 'next/link'
import { categories } from '@/lib/pages'
import { contactUrl, wefikUrl } from '@/lib/seo'

const columns = [
  {
    label: 'Library',
    items: [
      ['/components', 'Components'],
      ['/backgrounds', 'Backgrounds'],
      ['/blocks', 'Blocks'],
      ['/landing-pages', 'Landing pages'],
      ['/tools', 'Tools'],
    ],
  },
  {
    label: 'WASP',
    items: [
      ['/wasp', 'Overview'],
      ['/wasp/showcase', 'Showcase'],
      ['/wasp/compare', 'Compare'],
      ['/wasp/studio', 'Studio'],
      ['/docs/wasp/quick-start', 'Quick start'],
      ['/docs/wasp/reference', 'API reference'],
    ],
  },
  {
    label: 'Learn',
    items: [
      ['/docs/introduction', 'Introduction'],
      ['/docs/installation', 'Installation'],
      ['/docs/customization', 'Customising'],
      ['/docs/troubleshooting', 'Troubleshooting'],
      ['/docs/changelog', 'Changelog'],
    ],
  },
  {
    label: 'Company',
    items: [
      [wefikUrl, 'Wefik'],
      [contactUrl, 'Contact'],
      ['/docs/request-a-component', 'Request a component'],
    ],
  },
]

export function Footer() {
  return (
    <footer className="border-t border-border pt-12 pb-10 text-sm">
      <div className="grid grid-cols-2 gap-x-6 gap-y-8 md:grid-cols-4">
        {columns.map((column) => (
          <nav key={column.label} aria-label={column.label} className="min-w-0">
            <p className="mb-1 font-medium md:mb-3">{column.label}</p>
            <ul>
              {column.items.map(([href, title]) => (
                <li key={title}>
                  <Link href={href} className="flex min-h-11 items-center break-words text-muted underline-offset-4 transition-colors hover:text-fg hover:underline md:min-h-8">
                    {title}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <p className="mt-10 text-pretty text-muted">Wefik Motion. Animated React components you own, in {categories.length} categories. MIT licensed.</p>
      {/* The name as wide as the page, fading into it. A drawing, so it fits at any width and zoom. The line above already says it. */}
      <svg aria-hidden="true" viewBox="0 0 1000 345" className="mt-8 block w-full select-none">
        <defs>
          <linearGradient id="wefik-footer-fade" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="var(--fg)" />
            <stop offset="1" stopColor="var(--fg)" stopOpacity="0.1" />
          </linearGradient>
        </defs>
        <text x="0" y="338" textLength="1000" lengthAdjust="spacingAndGlyphs" fill="url(#wefik-footer-fade)" className="font-display text-[430px] font-extrabold">
          WEFIK
        </text>
      </svg>
    </footer>
  )
}
