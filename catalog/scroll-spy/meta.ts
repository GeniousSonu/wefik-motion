import type { ComponentMeta } from '../types'

export const scrollSpy: ComponentMeta = {
  name: 'scroll-spy',
  title: 'Scroll Spy',
  description: 'A table of contents that highlights the section currently in view, with aria-current for screen readers.',
  category: 'scroll',
  addedIn: '0.4.0',
  scrolls: true,
  tags: ['table of contents', 'active section', 'anchor nav', 'toc', 'scroll spy', 'navigation highlight'],
  about: {
    use: 'Put it in a sidebar next to a long document or specification page. It tells readers where they are and lets them jump between sections without scrolling back to a header. Best used when the page has four or more distinct headings; for two or three the overhead is not worth it.',
    how: 'Each item gets an onScroll trigger that fires when the matching heading crosses the offset line in the viewport. The active id is tracked in React state. The nav uses aria-current="location" on the active link, which screen readers announce as the current position. WASP handles the event batching so many simultaneous headings cause only one DOM update per frame.',
  },
  dependencies: [],
  registryDependencies: ['utils', 'wasp', 'wasp-scroll'],
  files: [{ path: 'registry/ui/scroll-spy.tsx', type: 'registry:ui' }],
  props: [
    { name: 'items', type: 'ScrollSpyItem[]', description: 'Table of contents entries. Each id must match a heading element on the page.' },
    { name: 'offset', type: 'number', default: '25', description: 'Trigger line position from the top of the viewport, as a percentage.' },
    { name: 'onActiveChange', type: '(id: string) => void', description: 'Called when the active section changes.' },
  ],
  controls: [
    { type: 'range', prop: 'offset', label: 'Trigger offset (%)', min: 5, max: 60, step: 5, default: 25 },
  ],
  snippet: {
    attributes: `items={[
  { id: 'intro', label: 'Introduction' },
  { id: 'setup', label: 'Setup' },
  { id: 'usage', label: 'Usage', depth: 2 },
  { id: 'api', label: 'API Reference', depth: 2 },
]}`,
  },
  usage: `'use client'

import { ScrollSpy } from '@/components/ui/scroll-spy'

export function Example() {
  return (
    <div className="flex gap-8">
      <ScrollSpy
        items={[
          { id: 'intro', label: 'Introduction' },
          { id: 'setup', label: 'Setup' },
          { id: 'api', label: 'API', depth: 2 },
        ]}
        className="sticky top-8 w-48 self-start"
      />
      <article>
        <h2 id="intro">Introduction</h2>
        <h2 id="setup">Setup</h2>
        <h2 id="api">API</h2>
      </article>
    </div>
  )
}`,
  related: ['smooth-scroll', 'scroll-progress', 'route-progress'],
}
