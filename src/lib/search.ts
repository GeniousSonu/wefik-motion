import { categoryLabels } from '@/catalog/categories'
import type { ComponentMeta } from '@/catalog/types'

/** Kinds of page that are not components, with the heading they are listed under. */
export const pageKinds = { start: 'Docs', wasp: 'WASP', tools: 'Tools', blocks: 'Blocks', 'landing-pages': 'Landing pages' } as const

export type SearchItem = Pick<ComponentMeta, 'name' | 'title' | 'description'> & {
  /** A component's category, or the kind of page it is. */
  category: ComponentMeta['category'] | keyof typeof pageKinds
  tags?: readonly string[]
  /** Where it opens, when it is not a component page. */
  href?: string
  /** A component, which can be run and installed. */
  live?: boolean
}

export const labelOf = (category: SearchItem['category']): string => (category in pageKinds ? pageKinds[category as keyof typeof pageKinds] : categoryLabels[category as ComponentMeta['category']])

/** True when one letter was missed, added, changed or swapped with its neighbour. */
export function nearly(a: string, b: string): boolean {
  if (Math.abs(a.length - b.length) > 1) return false
  let start = 0
  while (start < a.length && a[start] === b[start]) start++
  let end = 0
  while (end < Math.min(a.length, b.length) - start && a[a.length - 1 - end] === b[b.length - 1 - end]) end++
  const [left, right] = [a.slice(start, a.length - end), b.slice(start, b.length - end)]
  return Math.max(left.length, right.length) <= 1 || (left.length === 2 && left[0] === right[1] && left[1] === right[0])
}

const split = (text: string) => text.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean)

/** How well one typed word fits an item. 0 is not at all. */
function fit(word: string, item: SearchItem): number {
  const title = split(item.title)
  if (title.includes(word)) return 100
  if (title.some((part) => part.startsWith(word))) return 80
  if (item.title.toLowerCase().includes(word)) return 60
  const tags = split((item.tags ?? []).join(' '))
  if (tags.includes(word)) return 55
  if (tags.some((part) => part.startsWith(word))) return 45
  if (split(`${labelOf(item.category)} ${item.category}`).some((part) => part.startsWith(word) || `${part}s` === word)) return 40
  if (item.description.toLowerCase().includes(word)) return 20
  // A typing slip still finds it, but only once the word is long enough for that to mean something.
  if (word.length >= 4 && [...title, ...tags].some((part) => nearly(word, part) || nearly(word, part.slice(0, word.length)))) return 10
  return 0
}

/** Every word has to fit somewhere. The best fits come first. Of equal ones, what can be run and installed comes before pages about it. */
export function searchCatalog<Item extends SearchItem>(query: string, items: readonly Item[]): Item[] {
  const words = split(query)
  if (!words.length) return query.trim() ? [] : [...items]
  const whole = query.trim().toLowerCase()
  return items
    .map((item) => {
      const fits = words.map((word) => fit(word, item))
      const bonus = item.title.toLowerCase().startsWith(whole) ? 60 : 0
      return { item, score: fits.includes(0) ? 0 : fits.reduce((sum, each) => sum + each, 0) / fits.length + bonus }
    })
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score || Number(Boolean(b.item.live)) - Number(Boolean(a.item.live)))
    .map(({ item }) => item)
}
