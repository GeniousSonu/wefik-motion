import type { ComponentMeta } from '../types'

export const resizableSplit: ComponentMeta = {
  name: 'resizable-split',
  title: 'Resizable Split',
  description: 'Two panes with a draggable, keyboard-accessible separator.',
  category: 'layout',
  addedIn: '0.4.0',
  tags: ['split pane', 'resizable', 'draggable divider', 'panel layout', 'code editor layout', 'side by side'],
  about: {
    use: 'Useful for editor-style layouts where the user adjusts how much space each pane gets: a file tree alongside an editor, a preview alongside markup, or a form alongside its output. Only add it when the user genuinely benefits from resizing. For fixed-ratio layouts a plain flex or grid is simpler.',
    how: 'Pointer capture on the separator allows dragging even when the pointer leaves it. The split size is stored as a percentage and applied directly as a CSS width or height on the first pane. The second pane uses flex: 1 to fill the rest. Arrow keys shift the size in 1% steps (10% with Shift), and Home/End jump to the min/max. All moves are clamped to the configured min and max.',
  },
  dependencies: [],
  registryDependencies: ['utils', 'use-motion-safe'],
  files: [{ path: 'registry/ui/resizable-split.tsx', type: 'registry:ui' }],
  props: [
    { name: 'first', type: 'ReactNode', description: 'Content of the first pane.' },
    { name: 'second', type: 'ReactNode', description: 'Content of the second pane.' },
    { name: 'direction', type: "'horizontal' | 'vertical'", default: "'horizontal'", description: 'Split direction.' },
    { name: 'defaultSize', type: 'number', default: '50', description: 'Initial size of the first pane as a percentage (0–100).' },
    { name: 'min', type: 'number', default: '15', description: 'Minimum size of the first pane as a percentage.' },
    { name: 'max', type: 'number', default: '85', description: 'Maximum size of the first pane as a percentage.' },
    { name: 'separatorLabel', type: 'string', default: "'Resize panels'", description: 'Accessible label for the separator.' },
  ],
  controls: [
    { type: 'select', prop: 'direction', label: 'Direction', options: ['horizontal', 'vertical'], default: 'horizontal' },
    { type: 'range', prop: 'defaultSize', label: 'Default size (%)', min: 15, max: 85, step: 5, default: 50 },
    { type: 'range', prop: 'min', label: 'Min (%)', min: 5, max: 40, step: 5, default: 15 },
    { type: 'range', prop: 'max', label: 'Max (%)', min: 60, max: 95, step: 5, default: 85 },
  ],
  playable: true,
  usage: `'use client'

import { ResizableSplit } from '@/components/ui/resizable-split'

export function Example() {
  return (
    <ResizableSplit
      style={{ height: 400 }}
      first={<div className="p-4 h-full bg-neutral-100 dark:bg-neutral-800">Left pane</div>}
      second={<div className="p-4 h-full bg-neutral-50 dark:bg-neutral-900">Right pane</div>}
    />
  )
}`,
  related: ['bento-grid', 'comparison-table', 'masonry-grid'],
}
