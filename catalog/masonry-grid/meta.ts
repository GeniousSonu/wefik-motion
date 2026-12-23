import type { ComponentMeta } from '../types'

export const masonryGrid: ComponentMeta = {
  name: 'masonry-grid',
  title: 'Masonry Grid',
  description: 'A CSS column masonry with tag filtering. Pick a tag and only the cards with it stay.',
  category: 'layout',
  addedIn: '0.4.0',
  tags: ['masonry', 'pinterest layout', 'variable height grid', 'filtered gallery', 'column layout', 'isotope'],
  about: {
    use: 'Reach for this when your items have different heights and you want them to pack tightly without gaps, such as a gallery of quotes, images at different aspect ratios, or a blog card feed. Add tags when users need to narrow the view. Plain equal-height cards that do not need variable packing are better served by a standard CSS Grid.',
    how: 'The packing is plain CSS columns with a smallest width and a largest count, so the browser itself drops to two columns or one when there is no room, with no script measuring anything. Cards never break across columns. Filtering sets the hidden attribute, which takes a card out of the tab order too, and cards that come back fade in. Reading order runs down each column, so do not use it where the order across matters.',
  },
  dependencies: [],
  registryDependencies: ['utils'],
  files: [{ path: 'registry/ui/masonry-grid.tsx', type: 'registry:ui' }],
  props: [
    { name: 'items', type: 'MasonryItem[]', description: 'The cards. Each has an id, an array of tag strings, and children.' },
    { name: 'columns', type: 'number', default: '3', description: 'The most columns there can be.' },
    { name: 'minColumn', type: 'number', default: '200', description: 'The narrowest a column may get, in pixels. Fewer are shown when there is no room.' },
    { name: 'gap', type: 'number', default: '16', description: 'Gap between items in pixels.' },
    { name: 'allLabel', type: 'string', default: "'All'", description: 'Label for the show-all filter chip.' },
  ],
  controls: [
    { type: 'range', prop: 'columns', label: 'Columns', min: 1, max: 4, step: 1, default: 3 },
    { type: 'range', prop: 'gap', label: 'Gap (px)', min: 4, max: 32, step: 4, default: 16 },
  ],
  snippet: { children: `items={items}` },
  usage: `'use client'

import { MasonryGrid } from '@/components/ui/masonry-grid'

const items = [
  { id: 1, tags: ['design'], children: <div className="p-4 bg-neutral-100 dark:bg-neutral-800 rounded-2xl">Card content</div> },
]

export function Example() {
  return <MasonryGrid items={items} columns={3} />
}`,
  related: ['bento-grid', 'filter-grid', 'quote-wall'],
}
