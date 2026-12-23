import type { ComponentMeta } from '../types'

export const timelineList: ComponentMeta = {
  name: 'timeline-list',
  title: 'Timeline List',
  description: 'A vertical history list with a line that fills as you scroll past each event.',
  category: 'layout',
  addedIn: '0.4.0',
  tags: ['timeline', 'history', 'scroll animation', 'vertical steps', 'changelog', 'roadmap', 'progress'],
  about: {
    use: 'Reach for this for changelogs, company histories, roadmaps, or multi-step guides where the reader scrolls through events in order. The filling line gives a sense of progress. It is not right for unordered or concurrent events ; a grid is clearer for those.',
    how: 'Each event gets an IntersectionObserver. When the event\'s dot crosses the threshold (40% of the viewport), the dot is marked active and the connecting line above it fills via a CSS height transition. The line is a pseudo-element on the dot container whose height animates from 0 to 100% with a cubic-bezier curve. Reduced motion skips the animation and shows all items as already active.',
  },
  scrolls: true,
  dependencies: [],
  registryDependencies: ['utils', 'use-motion-safe', 'use-on-screen'],
  files: [{ path: 'registry/ui/timeline-list.tsx', type: 'registry:ui' }],
  props: [
    { name: 'items', type: 'TimelineEntry[]', description: 'The entries to display. Each has a date string, a title, optional body, and optional active flag.' },
  ],
  controls: [],
  snippet: { children: `items={items}` },
  usage: `import { TimelineList } from '@/components/ui/timeline-list'

export function Example() {
  return (
    <TimelineList
      items={[
        { date: 'Jan 2024', title: 'Public launch', body: 'Shipped to 10,000 users on day one.' },
        { date: 'Mar 2024', title: 'Series A', body: 'Raised $8 M to expand the team.' },
        { date: 'Sep 2024', title: 'API v2', body: 'Complete REST rewrite with OpenAPI spec.' },
      ]}
    />
  )
}`,
  related: ['bento-grid', 'filter-grid', 'logo-marquee'],
}
