import { categoryLabels } from './categories'
import { catalog } from './index'
import type { Category } from './types'

export interface NavGroup {
  /** Names the group's icon. */
  id: 'start' | Category
  label: string
  items: { href: string; title: string; /** A section heading shown above this item when it differs from the one before. */ group?: string; /** Came in with the newest release, so it gets a small dot. */ fresh?: boolean }[]
}

export const guides = [
  ['getting-started', 'Getting started'],
  ['installation', 'Installation'],
  ['customization', 'Customization'],
  ['changelog', 'Changelog'],
  ['contributing', 'Contributing'],
] as const

const version = (v: string) => v.split('.').map(Number).reduce((total, part) => total * 1000 + part, 0)
const newest = catalog.reduce((latest, item) => (version(item.addedIn) > version(latest) ? item.addedIn : latest), '0.0.0')

// Backgrounds have their own page in the header, so the sidebar leaves them out.
const sidebarCategories = [...new Set(catalog.map((item) => item.category))].filter((category) => category !== 'backgrounds')

export const navigation: NavGroup[] = [
  { id: 'start', label: 'Start here', items: guides.map(([slug, title]) => ({ href: `/docs/${slug}`, title })) },
  ...sidebarCategories.map((category) => ({
    id: category,
    label: categoryLabels[category],
    items: catalog.filter((item) => item.category === category).map((item) => ({ href: `/components/${item.name}`, title: item.title, group: item.group, fresh: item.addedIn === newest })),
  })),
]
