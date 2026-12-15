import type { ComponentMeta } from '@/catalog/types'

export type SearchItem = Pick<ComponentMeta, 'name' | 'title' | 'description'> & {
  /** 'start' is a guide page; anything else is a component's category. */
  category: ComponentMeta['category'] | 'start'
  /** Where it opens, when it is not a component page. */
  href?: string
}

/** Title matches come first, then description and category matches. */
export function searchCatalog<Item extends SearchItem>(query: string, items: readonly Item[]): Item[] {
  const wanted = query.trim().toLowerCase()
  if (!wanted) return [...items]
  const has = (text: string) => text.toLowerCase().includes(wanted)
  return [
    ...items.filter((item) => has(item.title)),
    ...items.filter((item) => !has(item.title) && (has(item.description) || has(item.category))),
  ]
}
