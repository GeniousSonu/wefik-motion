import type { ComponentMeta } from '../types'

export const weightText: ComponentMeta = {
  name: 'weight-text',
  title: 'Weight Text',
  description: 'Variable-font text where each character\'s weight swells toward the pointer, creating a ripple of bold through the phrase.',
  category: 'text',
  addedIn: '0.4.0',
  tags: ['variable font', 'font weight', 'pointer tracking', 'interactive text', 'weight swell', 'typographic'],
  about: {
    use: 'Works best with display text (a name, a tagline) on a hero or about section where you expect the user to hover. Requires a variable-weight font to be loaded; the effect degrades gracefully to no-op if the font has only fixed weights.',
    how: 'Each character is wrapped in an inline-block span with its own ref. On pointerMove the Euclidean distance from the cursor to each character\'s centre is computed. A lerp from minWeight to maxWeight based on distance / radius sets font-weight and font-variation-settings on each span. pointerLeave clears the inline styles so the cascade takes over. No React state is used, all updates are direct DOM style mutations for 60 fps performance. On touch it follows a finger drawn sideways, and swiping up or down scrolls the page as always.',
  },
  dependencies: [],
  registryDependencies: ['utils'],
  files: [{ path: 'registry/ui/weight-text.tsx', type: 'registry:ui' }],
  props: [
    { name: 'children', type: 'string', description: 'The text content.' },
    { name: 'minWeight', type: 'number', default: '100', description: 'Minimum font weight (default weight, away from pointer).' },
    { name: 'maxWeight', type: 'number', default: '900', description: 'Maximum font weight (at pointer).' },
    { name: 'radius', type: 'number', default: '80', description: 'Radius of effect in pixels.' },
    { name: 'duration', type: 'number', default: '0.15', description: 'Transition duration in seconds.' },
  ],
  controls: [
    { type: 'range', prop: 'minWeight', label: 'Min weight', min: 100, max: 400, step: 50, default: 100 },
    { type: 'range', prop: 'maxWeight', label: 'Max weight', min: 500, max: 900, step: 50, default: 900 },
    { type: 'range', prop: 'radius', label: 'Radius (px)', min: 20, max: 200, step: 10, default: 80 },
    { type: 'range', prop: 'fontSize', label: 'Font size', min: 20, max: 80, step: 2, default: 48, demoOnly: true },
  ],
  usage: `import { WeightText } from '@/components/ui/weight-text'

export function Example() {
  return (
    <WeightText className="text-5xl font-[100] tracking-tight">
      Hover me slowly
    </WeightText>
  )
}`,
  related: ['gradient-text', 'image-text', 'outline-text'],
}
