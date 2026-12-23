import type { ComponentMeta } from '../types'

export const bentoGrid: ComponentMeta = {
  name: 'bento-grid',
  title: 'Bento Grid',
  description: 'A responsive bento layout where each item can span different columns and rows, with a hover lift.',
  category: 'layout',
  addedIn: '0.4.0',
  tags: ['bento', 'feature grid', 'dashboard layout', 'card grid', 'mosaic', 'responsive grid'],
  about: {
    use: 'Best for feature or marketing sections where you want a visually varied grid that breaks the monotony of equal-sized cards. The 12-column base makes it easy to mix halves, thirds, and full-width cells. It is not a good fit for data-dense lists or tables where consistent widths aid scanning.',
    how: 'Uses CSS Grid with a 12-column template. Each item\'s colSpan and rowSpan are written as CSS custom properties and read by span declarations. At 768 px the grid narrows to 6 columns with the wider items snapped. At 480 px all items span the full width. The hover lift is a transform/box-shadow transition gated on `(hover: hover)` to avoid a stuck-state on touch.',
  },
  dependencies: [],
  registryDependencies: ['utils'],
  files: [{ path: 'registry/ui/bento-grid.tsx', type: 'registry:ui' }],
  props: [
    { name: 'items', type: 'BentoItem[]', description: 'The cells. Each has children, an optional colSpan (1–12), rowSpan, and className.' },
    { name: 'gap', type: 'number', default: '16', description: 'Gap between cells in pixels.' },
  ],
  controls: [
    { type: 'range', prop: 'gap', label: 'Gap (px)', min: 4, max: 32, step: 4, default: 16 },
  ],
  snippet: {
    children: `items={items}`,
  },
  usage: `import { BentoGrid } from '@/components/ui/bento-grid'

export function Example() {
  return (
    <BentoGrid
      items={[
        { colSpan: 8, rowSpan: 2, children: <div className="p-6 h-full bg-neutral-100 dark:bg-neutral-800">Main feature</div> },
        { colSpan: 4, children: <div className="p-6 h-full bg-neutral-100 dark:bg-neutral-800">Secondary</div> },
        { colSpan: 4, children: <div className="p-6 h-full bg-neutral-100 dark:bg-neutral-800">Also secondary</div> },
        { colSpan: 6, children: <div className="p-6 h-full bg-neutral-100 dark:bg-neutral-800">Half</div> },
        { colSpan: 6, children: <div className="p-6 h-full bg-neutral-100 dark:bg-neutral-800">Half</div> },
      ]}
    />
  )
}`,
  related: ['stat-card', 'border-light-card', 'masonry-grid'],
}
