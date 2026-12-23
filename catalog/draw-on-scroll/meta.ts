import type { ComponentMeta } from '../types'

export const drawOnScroll: ComponentMeta = {
  name: 'draw-on-scroll',
  title: 'Draw on Scroll',
  description: 'An SVG path that draws itself as you scroll, with milestones that pop in as the line reaches them.',
  category: 'scroll',
  addedIn: '0.4.0',
  scrolls: true,
  fill: true,
  tags: ['draw on scroll', 'svg path', 'journey line', 'process line', 'timeline', 'scroll draw', 'animated path'],
  about: {
    use: 'Use for a journey, a process, or a roadmap where the visual metaphor of drawing reinforces that things happen in order. Keep the path simple - a smooth S-curve or a staircase shape reads better than a tangled line. Three to five milestones is enough; more and the labels start to crowd.',
    how: 'The path is measured with getTotalLength on mount. WASP drives strokeDashoffset from full (hidden) to 0 (fully drawn) as the user scrolls. Milestone dots are placed at parametric positions on the path using getPointAtLength, so they align exactly with the drawn line regardless of path shape.',
  },
  dependencies: [],
  registryDependencies: ['utils', 'wasp-scroll', 'use-wasp'],
  files: [{ path: 'registry/ui/draw-on-scroll.tsx', type: 'registry:ui' }],
  props: [
    { name: 'path', type: 'string', description: 'SVG path d attribute. Defaults to a gentle S-curve.' },
    { name: 'milestones', type: 'DrawMilestone[]', default: '[]', description: 'Each milestone has a label, optional body, and a 0–1 position along the path.' },
    { name: 'color', type: 'string', default: "'currentColor'", description: 'Stroke and dot colour.' },
    { name: 'strokeWidth', type: 'number', default: '2', description: 'Stroke width in pixels.' },
    { name: 'scrollHeight', type: 'number', default: '1600', description: 'Height of the scroll zone in pixels.' },
    { name: 'viewBoxWidth', type: 'number', default: '400', description: 'SVG viewBox width.' },
    { name: 'viewBoxHeight', type: 'number', default: '600', description: 'SVG viewBox height.' },
  ],
  controls: [
    { type: 'range', prop: 'strokeWidth', label: 'Stroke width (px)', min: 1, max: 8, step: 0.5, default: 2 },
    { type: 'range', prop: 'scrollHeight', label: 'Scroll height (px)', min: 800, max: 3000, step: 200, default: 1600 },
  ],
  usage: `'use client'

import { DrawOnScroll } from '@/components/ui/draw-on-scroll'

export function Example() {
  return (
    <DrawOnScroll
      milestones={[
        { label: 'Start', body: 'Where we began.', position: 0.1 },
        { label: 'Pivot', body: 'The key decision.', position: 0.5 },
        { label: 'Launch', body: 'Ship day.', position: 0.9 },
      ]}
    />
  )
}`,
  related: ['scroll-reveal', 'sticky-steps', 'scroll-fill-text'],
}
