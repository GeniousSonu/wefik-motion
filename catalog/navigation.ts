import { blockHref, blocks } from '../catalog-blocks/index'
import { addedOn } from './added-on'
import { componentHref } from './href'
import { categoryLabels } from './categories'
import { catalog } from './index'
import type { Category } from './types'

export interface NavGroup {
  /** Names the group's icon. */
  id: 'start' | 'blocks' | 'landing-pages' | Category
  label: string
  items: { href: string; title: string; /** A section heading shown above this item when it differs from the one before. */ group?: string; /** The day it joined the library, for the New badge. */ added?: string }[]
}

export const guides = [
  ['getting-started', 'Getting started', 'What you need, and how the first component gets into your project.'],
  ['installation', 'Installation', 'Add components with the shadcn command, by short name or by hand.'],
  ['customization', 'Customization', 'Change colours, sizes and motion in your own copy of the code.'],
  ['changelog', 'Changelog', 'What has been added, changed and fixed in each version.'],
  ['contributing', 'Contributing', 'How a component is built, tested and added to the library.'],
] as const

// Backgrounds have their own page in the header, so the sidebar leaves them out.
const sidebarCategories = (Object.keys(categoryLabels) as Category[]).filter((category) => category !== 'backgrounds' && catalog.some((item) => item.category === category))

const start: NavGroup = { id: 'start', label: 'Start here', items: guides.map(([slug, title]) => ({ href: `/docs/${slug}`, title })) }

const groupOf = (category: Category): NavGroup => ({
  id: category,
  label: categoryLabels[category],
  items: catalog.filter((item) => item.category === category).map((item) => ({ href: componentHref(item), title: item.title, group: item.group, added: addedOn[item.name] })),
})

export const navigation: NavGroup[] = [start, ...sidebarCategories.map(groupOf)]

const blockItem = (block: (typeof blocks)[number]) => ({ href: blockHref(block), title: block.title, added: addedOn[block.name] })

/** The sidebar beside a block: the guides and the blocks. */
export const blockNavigation: NavGroup[] = [
  start,
  { id: 'blocks', label: 'Blocks', items: blocks.filter((block) => block.kind !== 'landing').map(blockItem) },
]

/** The sidebar beside a landing page. */
export const landingNavigation: NavGroup[] = [start, { id: 'landing-pages', label: 'Landing pages', items: blocks.filter((block) => block.kind === 'landing').map(blockItem) }]

/** The sidebar beside a background: the guides and the other backgrounds, nothing else. */
export const backgroundNavigation: NavGroup[] = [start, groupOf('backgrounds')]
