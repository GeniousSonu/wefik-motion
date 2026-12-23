import type { ComponentMeta } from '../types'
export const hideHeader: ComponentMeta = {
  name: 'hide-header', title: 'Hide Header', description: 'A sticky header that hides on scroll down and returns on scroll up.',
  category: 'navigation', addedIn: '0.4.0', scrolls: true,
  tags: ['sticky header', 'hide on scroll', 'scroll-aware navbar', 'smart header', 'auto-hide'],
  about: {
    use: 'Useful for content-heavy pages where the header would occupy too much vertical space while the reader is scrolling. The header reappears the moment the reader scrolls back up, which keeps navigation accessible without being permanently visible. Avoid it on short pages or forms where the header is never in the way.',
    how: 'Listens to window scroll with a passive listener. Tracks the previous scroll position and hides the element (translateY(-110%)) when the reader has scrolled down more than the threshold since the last change, and un-hides it when they scroll up by more than 8 px. requestAnimationFrame batches the updates. The CSS transition is gated on prefers-reduced-motion.',
  },
  dependencies: [], registryDependencies: ['utils', 'use-motion-safe'],
  files: [{ path: 'registry/ui/hide-header.tsx', type: 'registry:ui' }],
  props: [
    { name: 'children', type: 'ReactNode', description: 'Content of the header.' },
    { name: 'threshold', type: 'number', default: '60', description: 'px scrolled down before the header hides.' },
    { name: 'as', type: "'header' | 'div' | 'nav'", default: "'header'", description: 'HTML element to render.' },
  ],
  controls: [{ type: 'range', prop: 'threshold', label: 'Threshold (px)', min: 20, max: 200, step: 10, default: 60 }],
  snippet: { children: `threshold={60}` },
  usage: `'use client'\nimport { HideHeader } from '@/components/ui/hide-header'\n\nexport function Example() {\n  return (\n    <HideHeader className="bg-white dark:bg-black px-6 py-4">\n      <nav>My navigation</nav>\n    </HideHeader>\n  )\n}`,
  related: ['rail-sidebar', 'command-menu', 'crumb-trail'],
}
