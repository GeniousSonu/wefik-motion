import { componentHref } from '@/catalog/href'
import type { ComponentMeta } from '@/catalog/types'
import type { CardItem } from '@/components/docs/ComponentCard'
import { factsOf } from './tech'

/** The little a card needs from a component's full entry, so the rest is never sent to the browser. */
export const cardOf = (item: ComponentMeta): CardItem => ({
  name: item.name,
  href: componentHref(item),
  title: item.title,
  description: item.description,
  category: item.category,
  tags: item.tags ?? [],
  tech: factsOf(item).tech,
  defaults: Object.fromEntries(item.controls.map((control) => [control.prop, control.default])),
  playable: item.playable,
  scrolls: item.scrolls,
})
