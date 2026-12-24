import { componentHref } from '@/catalog/href'
import { catalog } from '@/catalog/index'
import { guides } from '@/catalog/navigation'
import { parseGuide, readGuide } from '@/lib/docs'
import { pages } from '@/lib/pages'
import type { SearchItem } from '@/lib/search'

export const dynamic = 'force-static'

/** The sections of every guide, so a search lands on the paragraph and not only on the page. The changelog would drown the rest. */
const sections = (): SearchItem[] =>
  guides
    .filter(([slug]) => slug !== 'changelog')
    .flatMap(([slug, title]) =>
      parseGuide(readGuide(slug).markdown)
        .headings.filter(({ depth }) => depth <= 3)
        .map(({ id, text }) => ({ name: `docs-${slug}#${id}`, title: text, description: `In ${title}`, category: 'start' as const, href: `/docs/${slug}#${id}` })),
    )

const components = new Set(catalog.map(componentHref))

/** What the search box looks through. Fetched when it is first opened, so it is not part of every page. */
export const GET = () => Response.json([...pages.map(({ name, title, description, category, tags, href }) => ({ name, title, description, category, tags, href, ...(components.has(href) && { live: true }) })), ...sections()])
