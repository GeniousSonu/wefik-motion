import type { ComponentMeta } from '../types'

export const shimmerText: ComponentMeta = {
  name: 'shimmer-text',
  title: 'Shimmer Text',
  description: 'Text with a band of light that glides across it, like a loading state that looks expensive.',
  category: 'text',
  addedIn: '0.3.0',
  tags: ['shiny text', 'text gradient animation', 'thinking indicator', 'loading text', 'highlight sweep', 'ai status'],
  about: {
    use: 'Handy for status lines like Thinking or Searching your files in a chat interface, and equally for a small New badge or eyebrow above a headline. It suggests activity, so leaving it on ordinary copy misleads. If you want a full loader with more presence, see Shimmer Loader.',
    how: 'A linear gradient twice the width of the text is clipped to the glyphs with background-clip and slid across by a CSS keyframe. There is no per-frame JavaScript; an intersection observer merely pauses it off screen. Animating background position repaints the text, which is cheap at this size. Reduced motion leaves flat text in the base colour.',
  },
  dependencies: [],
  registryDependencies: ['utils', 'use-on-screen'],
  files: [{ path: 'registry/ui/shimmer-text.tsx', type: 'registry:ui' }],
  props: [
    { name: 'text', type: 'string', description: 'The words to show.' },
    { name: 'speed', type: 'number', default: "2.5", description: 'Seconds for the light to cross, including the pause.' },
    { name: 'color', type: 'string', description: 'Colour of the text at rest, as a hex value. Grey when left out.' },
    { name: 'highlight', type: 'string', description: 'Colour of the moving light, as a hex value. Black on light pages and white on dark ones when left out.' },
    { name: 'as', type: 'ElementType', default: "'span'", description: 'Element to render.' },
  ],
  controls: [
    { type: 'text', prop: 'text', label: 'Text', default: 'Something good is on its way' },
    { type: 'range', prop: 'speed', label: 'Speed (s)', min: 0.8, max: 6, step: 0.1, default: 2.5 },
    { type: 'color', prop: 'highlight', label: 'Light colour', default: '' },
    { type: 'range', prop: 'fontSize', label: 'Font size', min: 16, max: 96, step: 2, default: 30, demoOnly: true },
    { type: 'color', prop: 'textColor', label: 'Text colour', default: '', demoOnly: true },
  ],
  usage: `import { ShimmerText } from '@/components/ui/shimmer-text'

export function Example() {
  return <ShimmerText as="h2" text="Something good is on its way" />
}`,
  related: ['wave-text', 'glitch-text', 'text-scramble'],
}
