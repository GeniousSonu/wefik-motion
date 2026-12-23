import type { ComponentMeta } from '../types'

export const shimmerLoader: ComponentMeta = {
  name: 'shimmer-loader',
  title: 'Shimmer Loader',
  description: 'The word "Loading" with a band of light sweeping across it and three dots that bounce in a wave.',
  category: 'loaders',
  addedIn: '0.3.0',
  tags: ['loading text', 'bouncing dots', 'shimmer text', 'thinking indicator', 'typing dots', 'chat ai'],
  about: {
    use: 'A tidy fit for conversational and generative interfaces, where a line saying Thinking or Writing with three dots reads better than a spinner. It sits on a text baseline, so it can replace the reply that is coming. If you only need the glint on a phrase, with no dots, use Shimmer Text.',
    how: 'The word has a moving gradient clipped to its glyphs, and each dot is a span bouncing on a staggered transform keyframe. Everything is CSS, injected once, and paused by an intersection observer when off screen. It announces itself with the status role. Under reduced motion the gradient and the bouncing stop, leaving flat grey text.',
  },
  dependencies: [],
  registryDependencies: ['utils', 'use-on-screen'],
  files: [{ path: 'registry/ui/shimmer-loader.tsx', type: 'registry:ui' }],
  props: [
    { name: 'text', type: 'string', default: "'Loading'", description: 'The word the light runs across. The dots are added after it.' },
    { name: 'size', type: 'number', default: '28', description: 'Font size in pixels.' },
    { name: 'color', type: 'string', description: 'Colour of the text at rest, as a hex value. Grey when left out.' },
    { name: 'highlight', type: 'string', description: 'Colour of the moving light and the dots, as a hex value. Black on light pages and white on dark ones when left out.' },
    { name: 'speed', type: 'number', default: '1', description: '1 is the default pace; 2 is twice as fast.' },
    { name: 'dots', type: 'number', default: '3', description: 'How many dots bounce after the word. Use 0 for none.' },
    { name: 'label', type: 'string', description: 'What a screen reader says. Defaults to the text.' },
  ],
  controls: [
    { type: 'text', prop: 'text', label: 'Text', default: 'Loading' },
    { type: 'range', prop: 'size', label: 'Font size', min: 16, max: 80, step: 2, default: 28 },
    { type: 'color', prop: 'color', label: 'Resting colour', default: '' },
    { type: 'color', prop: 'highlight', label: 'Light colour', default: '' },
    { type: 'range', prop: 'speed', label: 'Speed', min: 0.25, max: 3, step: 0.25, default: 1 },
    { type: 'range', prop: 'dots', label: 'Dots', min: 0, max: 6, step: 1, default: 3 },
  ],
  usage: `import { ShimmerLoader } from '@/components/ui/shimmer-loader'

export function Example() {
  return <ShimmerLoader text="Loading" />
}`,
  related: ['shimmer-text', 'wave-text', 'liquid-text-loader'],
}
