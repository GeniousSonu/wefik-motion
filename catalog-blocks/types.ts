import type { PropDoc, SharedItem } from '../catalog/types'

/** A whole page section. Kept apart from the components, so their counts, search and grids are untouched. */
export interface BlockMeta extends SharedItem {
  addedIn: string
  props: PropDoc[]
  usage: string
}
