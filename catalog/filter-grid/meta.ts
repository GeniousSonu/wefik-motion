import type { ComponentMeta } from '../types'

export const filterGrid: ComponentMeta = {
  name: 'filter-grid',
  title: 'Filter Grid',
  description: 'Filter chips that show and hide grid items. Hidden items collapse without reflowing neighbours.',
  category: 'layout',
  addedIn: '0.4.0',
  tags: ['filter chips', 'category filter', 'isotope', 'tag filter', 'grid filter', 'portfolio filter'],
  about: {
    use: 'Good for portfolios, project showcases, or any grid where the user needs to narrow by category. The chips are real buttons with keyboard focus. Use it when you have a manageable number of categories (two to eight) and items (up to around 50). Very large item counts are better served by a server-side filter that reduces the DOM.',
    how: 'Each item gets an array of tag strings. Active filter is a React state string; null means show all. Hidden items have their height set to 0 and opacity 0, collapsing them without removing them from the DOM. This avoids a full re-render on each chip press. The scale on hidden items gives a subtle exit cue without layout shift on neighbours.',
  },
  dependencies: [],
  registryDependencies: ['utils', 'use-motion-safe'],
  files: [{ path: 'registry/ui/filter-grid.tsx', type: 'registry:ui' }],
  props: [
    { name: 'items', type: 'FilterGridItem[]', description: 'Grid items. Each has an id, an array of tags, and children.' },
    { name: 'allLabel', type: 'string', default: "'All'", description: 'Label for the show-all chip.' },
    { name: 'gap', type: 'number', default: '16', description: 'Gap between items in pixels.' },
    { name: 'minWidth', type: 'number', default: '200', description: 'Minimum item width; the grid wraps automatically.' },
  ],
  controls: [
    { type: 'range', prop: 'gap', label: 'Gap (px)', min: 4, max: 32, step: 4, default: 16 },
    { type: 'range', prop: 'minWidth', label: 'Min width (px)', min: 120, max: 320, step: 20, default: 200 },
  ],
  snippet: { children: `items={items}` },
  usage: `'use client'

import { FilterGrid } from '@/components/ui/filter-grid'

const items = [
  { id: 1, tags: ['Engineering'], children: <div className="p-4 rounded-2xl bg-neutral-100 dark:bg-neutral-800">Item one</div> },
  { id: 2, tags: ['Design'], children: <div className="p-4 rounded-2xl bg-neutral-100 dark:bg-neutral-800">Item two</div> },
]

export function Example() {
  return <FilterGrid items={items} />
}`,
  related: ['masonry-grid', 'bento-grid', 'comparison-table'],
}
