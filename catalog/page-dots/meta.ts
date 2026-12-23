import type { ComponentMeta } from '../types'
export const pageDots: ComponentMeta = {
  name: 'page-dots', title: 'Page Dots', description: 'Pagination with a morphing window of page numbers that collapses distant pages to ellipses.',
  category: 'navigation', addedIn: '0.4.0',
  tags: ['pagination', 'page numbers', 'pager', 'ellipsis pagination', 'page navigation', 'results navigation'],
  about: {
    use: 'Standard pagination for search results, tables, or lists with many pages. The window of visible page numbers stays centred around the current page, with ellipses for the skipped ranges. Use it when you have more than ten pages; for fewer, show all page numbers directly.',
    how: 'The visible page numbers are computed by a pure function: always shows the first and last page, and fills the window in the middle capped to the configured window size. Ellipses mark the gaps. Each number is a button with aria-current="page" on the active one. Prev and next buttons clamp to the page bounds.',
  },
  dependencies: [], registryDependencies: ['utils', 'use-motion-safe'],
  files: [{ path: 'registry/ui/page-dots.tsx', type: 'registry:ui' }],
  props: [
    { name: 'total', type: 'number', description: 'Total number of pages.' },
    { name: 'current', type: 'number', description: 'The currently active page (1-based).' },
    { name: 'window', type: 'number', default: '7', description: 'How many places there are, gaps included, without the arrows. At least 5.' },
    { name: 'onPageChange', type: '(page: number) => void', description: 'Callback when a page is clicked.' },
    { name: 'showPrevNext', type: 'boolean', default: 'true', description: 'Whether to show previous and next buttons.' },
  ],
  controls: [
    { type: 'range', prop: 'total', label: 'Total pages', min: 1, max: 50, step: 1, default: 20 },
    { type: 'range', prop: 'window', label: 'Window size', min: 5, max: 11, step: 2, default: 7 },
    { type: 'boolean', prop: 'showPrevNext', label: 'Show prev/next', default: true },
  ],
  playable: true,
  snippet: { children: `total={20} current={5}` },
  usage: `'use client'\nimport { useState } from 'react'\nimport { PageDots } from '@/components/ui/page-dots'\n\nexport function Example() {\n  const [page, setPage] = useState(1)\n  return <PageDots total={20} current={page} onPageChange={setPage} />\n}`,
  related: ['slide-tabs', 'crumb-trail', 'mobile-tab-bar'],
}
