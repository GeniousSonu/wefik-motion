import { addedOn } from '@/catalog/added-on'
import { categoryLabels } from '@/catalog/categories'
import { categoryHref, componentHref } from '@/catalog/href'
import { catalog } from '@/catalog/index'
import { guides } from '@/catalog/navigation'
import type { Category } from '@/catalog/types'
import { tools } from '@/components/tools/list'
import { blockHref, blocks } from '../../catalog-blocks/index'
import { presetPages } from './preset-pages'
import type { SearchItem } from './search'
import { categoryCopy, guidePicture } from './seo'

/** Categories in the order they are shown. */
export const categories = (Object.keys(categoryLabels) as Category[]).filter((category) => catalog.some((item) => item.category === category))

/** Everything that can be copied from the site: parts, whole sections, pages and tools. */
export const resourceCount = catalog.length + blocks.length + tools.length

type Page = SearchItem & { href: string; added?: string }

/** Every page worth finding, for the search box, the sitemap and llms.txt alike. */
export const pages: Page[] = [
  ...guides.map(([slug, title, description]) => ({ name: guidePicture(slug), title, description, category: 'start' as const, href: `/docs/${slug}` })),
  { name: 'wasp', title: 'WEFIK WASP animation engine', description: 'Tweens, timelines, scroll triggers, gestures, springs, text and page transitions, with no dependencies.', category: 'wasp', tags: ['gsap alternative', 'javascript animation library', 'react animation', 'smooth scroll', 'timeline', 'scrolltrigger', 'easing'], href: '/wasp' },
  { name: 'wasp-showcase', title: 'WEFIK WASP showcase', description: 'Live scenes to throw, scrub, slow down and rewind, and thirty presets.', category: 'wasp', tags: ['examples', 'demos', 'scroll animation', 'springs'], href: '/wasp/showcase' },
  { name: 'wasp-compare', title: 'WASP vs GSAP, Motion and Lenis', description: 'Size, frame times, licence and features side by side, measured.', category: 'wasp', tags: ['gsap', 'framer motion', 'lenis', 'benchmark', 'alternative'], href: '/wasp/compare' },
  { name: 'wasp-brand', title: 'WEFIK WASP logo and brand', description: 'The logo as SVG files, its colours, and how to tell that a site runs on WASP.', category: 'wasp', tags: ['logo', 'press', 'wappalyzer', 'detect'], href: '/wasp/brand' },
  { name: 'wasp-studio', title: 'WEFIK WASP Studio', description: 'Adjust thirty animation presets, line up a timeline and copy the code.', category: 'wasp', tags: ['playground', 'animation editor', 'easing', 'spring', 'code generator'], href: '/wasp/studio' },
  ...presetPages.map(({ name, title, description, tags, href }) => ({ name: `wasp-preset-${name}`, title: `${title} preset`, description, tags, category: 'wasp' as const, href })),
  ...tools.map(({ name, title, description, tags }) => ({ name, title, description, tags, category: 'tools' as const, href: `/tools/${name}` })),
  ...blocks.map((block) => ({ name: block.name, title: block.title, description: block.description, tags: block.tags, category: block.kind === 'landing' ? ('landing-pages' as const) : ('blocks' as const), href: blockHref(block), added: addedOn[block.name] })),
  ...catalog.map((item) => ({ name: item.name, title: item.title, description: item.description, tags: item.tags, category: item.category, href: componentHref(item), added: addedOn[item.name] })),
]

/** The pages that list others. */
export const indexPages = [
  { title: 'Components', description: `${catalog.length} animated React components.`, href: '/components' },
  { title: 'Blocks', description: 'Whole page sections.', href: '/blocks' },
  { title: 'Landing pages', description: 'Finished pages made from the library.', href: '/landing-pages' },
  { title: 'Tools', description: 'Small browser tools for easing, colour, type and shape.', href: '/tools' },
  ...categories.map((category) => ({ title: categoryLabels[category], description: categoryCopy[category].text, href: categoryHref(category) })),
]
