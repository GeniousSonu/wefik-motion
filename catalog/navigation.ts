import { blocks } from '../catalog-blocks/index'
import { addedOn } from './added-on'
import { componentHref } from './href'
import { categoryLabels } from './categories'
import { catalog } from './index'
import type { Category } from './types'

export interface NavGroup {
  /** Names the group's icon. */
  id: 'start' | 'blocks' | Category
  label: string
  items: { href: string; title: string; /** A section heading shown above this item when it differs from the one before. */ group?: string; /** The day it joined the library, for the New badge. */ added?: string }[]
}

export const guides = [
  ['getting-started', 'Getting started'],
  ['installation', 'Installation'],
  ['customization', 'Customization'],
  ['changelog', 'Changelog'],
  ['contributing', 'Contributing'],
] as const

// Backgrounds have their own page in the header, so the sidebar leaves them out.
const sidebarCategories = [...new Set(catalog.map((item) => item.category))].filter((category) => category !== 'backgrounds')

const start: NavGroup = { id: 'start', label: 'Start here', items: guides.map(([slug, title]) => ({ href: `/docs/${slug}`, title })) }

const groupOf = (category: Category): NavGroup => ({
  id: category,
  label: categoryLabels[category],
  items: catalog.filter((item) => item.category === category).map((item) => ({ href: componentHref(item), title: item.title, group: item.group, added: addedOn[item.name] })),
})

export const navigation: NavGroup[] = [start, ...sidebarCategories.map(groupOf)]

/** For the sections that have nothing to list yet. */
export const guideNavigation: NavGroup[] = [start]

/** The sidebar beside a block: the guides and the blocks. */
export const blockNavigation: NavGroup[] = [
  start,
  { id: 'blocks', label: 'Blocks', items: blocks.map((block) => ({ href: `/blocks/${block.name}`, title: block.title, added: addedOn[block.name] })) },
]

/** The sidebar beside a background: the guides and the other backgrounds, nothing else. */
export const backgroundNavigation: NavGroup[] = [start, groupOf('backgrounds')]
