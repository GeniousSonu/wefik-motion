import type { ComponentMeta } from '../types'

export const markerText: ComponentMeta = {
  name: 'marker-text',
  title: 'Marker Text',
  description: 'A hand-drawn SVG annotation, highlighter, underline, circle or strikethrough, that draws over a phrase when it enters the viewport.',
  category: 'text',
  addedIn: '0.4.0',
  tags: ['highlight', 'underline', 'circle', 'strike', 'annotation', 'hand-drawn', 'marker', 'emphasis'],
  about: {
    use: 'Use to call out a key word or phrase within a paragraph, a product name, a price, a claim. The drawing motion draws the eye. Use sparingly: one or two per section. The component is inline so it flows naturally inside any text element.',
    how: 'An SVG is absolutely positioned over the text span. Each SVG uses pathLength="1" so stroke-dashoffset: 1 → 0 animates the draw regardless of actual path length. The highlight effect uses a filled path with low opacity; underline and circle use stroked paths; strike draws a line through the vertical midpoint. Trigger is an IntersectionObserver (useOnScreen) with no re-trigger, once drawn, it stays. Reduced motion skips the animation and shows the annotation immediately.',
  },
  dependencies: [],
  registryDependencies: ['utils', 'use-on-screen', 'use-motion-safe'],
  files: [{ path: 'registry/ui/marker-text.tsx', type: 'registry:ui' }],
  props: [
    { name: 'children', type: 'ReactNode', description: 'The text to annotate.' },
    { name: 'effect', type: "'highlight' | 'underline' | 'circle' | 'strike'", default: "'highlight'", description: 'The marker style to apply.' },
    { name: 'color', type: 'string', default: "'#facc15'", description: 'Stroke/fill colour.' },
    { name: 'duration', type: 'number', default: '0.6', description: 'Animation duration in seconds.' },
  ],
  controls: [
    { type: 'select', prop: 'effect', label: 'Effect', options: ['highlight', 'underline', 'circle', 'strike'], default: 'highlight' },
    { type: 'text', prop: 'color', label: 'Colour', default: '#facc15' },
    { type: 'range', prop: 'duration', label: 'Duration (s)', min: 0.2, max: 1.5, step: 0.05, default: 0.6 },
    { type: 'range', prop: 'fontSize', label: 'Font size', min: 18, max: 72, step: 2, default: 40, demoOnly: true },
  ],
  usage: `import { MarkerText } from '@/components/ui/marker-text'

export function Example() {
  return (
    <p className="text-2xl">
      We built this in{' '}
      <MarkerText effect="highlight" color="#86efac">
        three days
      </MarkerText>
      .
    </p>
  )
}`,
  related: ['gradient-text', 'line-reveal', 'shimmer-text'],
}
