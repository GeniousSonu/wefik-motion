import type { PropDoc, SharedItem } from '../catalog/types'

/** A whole page section. Kept apart from the components, so their counts, search and grids are untouched. */
export interface BlockMeta extends SharedItem {
  addedIn: string
  /** Other words people search for, such as "hover" or "marquee". */
  tags?: string[]
  /** Two short passages for the component's page: when to reach for it, and how it works. Written for this component alone. */
  about?: { use: string; how: string }
  /** 'landing' is a finished page, listed under Landing pages. Anything else is one section. */
  kind?: 'landing'
  props: PropDoc[]
  usage: string
}
