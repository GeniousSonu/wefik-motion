import { categoryLabels } from './categories'
import { catalog } from './index'
import type { Category } from './types'

export interface NavGroup {
  /** Names the group's icon. */
  id: 'start' | Category
  label: string
  items: { href: string; title: string; /** A section heading shown above this item when it differs from the one before. */ group?: string }[]
}

export const guides = [
  ['getting-started', 'Getting started'],
  ['installation', 'Installation'],
  ['customization', 'Customization'],
  ['changelog', 'Changelog'],
  ['contributing', 'Contributing'],
] as const

export const navigation: NavGroup[] = [
  { id: 'start', label: 'Start here', items: guides.map(([slug, title]) => ({ href: `/docs/${slug}`, title })) },
  ...[...new Set(catalog.map((item) => item.category))].map((category) => ({
    id: category,
    label: categoryLabels[category],
    items: catalog.filter((item) => item.category === category).map((item) => ({ href: `/components/${item.name}`, title: item.title, group: item.group })),
  })),
]
