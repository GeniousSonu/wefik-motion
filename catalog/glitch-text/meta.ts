import type { ComponentMeta } from '../types'

export const glitchText: ComponentMeta = {
  name: 'glitch-text',
  title: 'Glitch Text',
  description: 'Text that tears into cyan and magenta layers in short bursts, like a signal losing its lock.',
  category: 'text',
  addedIn: '0.3.0',
  tags: ['glitch effect', 'cyberpunk', 'rgb split', 'distorted text', 'chromatic aberration', 'error title'],
  about: {
    use: 'Fits a 404 page, a music release or a game studio\'s headline, where a broken-signal mood is wanted. Keep it to a single large line; small text loses its shape during a burst. Calm brands and accessibility-sensitive pages should skip it, and Text Scramble offers a technical feel with less flashing.',
    how: 'Two pseudo-elements copy the string in two colours and, during the first 12% of each cycle, jump sideways through changing clip-path strips; the main text jitters with them. It is all CSS with stepped keyframes, paused off screen, with no script per frame. Set trigger to hover to limit it. Reduced motion shows clean, still text.',
  },
  dependencies: [],
  registryDependencies: ['utils', 'use-on-screen'],
  files: [{ path: 'registry/ui/glitch-text.tsx', type: 'registry:ui' }],
  props: [
    { name: 'text', type: 'string', description: 'The words to show.' },
    { name: 'interval', type: 'number', default: "3", description: 'Seconds between one burst and the next.' },
    { name: 'intensity', type: 'number', default: "3", description: 'How far the colour layers split, in pixels.' },
    { name: 'trigger', type: "'loop' | 'hover'", default: "'loop'", description: 'Glitch on a loop, or each time the pointer arrives.' },
    { name: 'colorA', type: 'string', default: "'#00e5ff'", description: 'First colour layer, as a hex value.' },
    { name: 'colorB', type: 'string', default: "'#ff2d95'", description: 'Second colour layer, as a hex value.' },
    { name: 'as', type: 'ElementType', default: "'span'", description: 'Element to render.' },
  ],
  controls: [
    { type: 'text', prop: 'text', label: 'Text', default: 'Signal lost' },
    { type: 'range', prop: 'interval', label: 'Every (s)', min: 1, max: 8, step: 0.5, default: 3 },
    { type: 'range', prop: 'intensity', label: 'Split (px)', min: 1, max: 8, step: 1, default: 3 },
    { type: 'select', prop: 'trigger', label: 'Trigger', options: ['loop', 'hover'], default: 'loop' },
    { type: 'color', prop: 'colorA', label: 'Layer one', default: '#00e5ff' },
    { type: 'color', prop: 'colorB', label: 'Layer two', default: '#ff2d95' },
    { type: 'range', prop: 'fontSize', label: 'Font size', min: 16, max: 96, step: 2, default: 24, demoOnly: true },
    { type: 'color', prop: 'textColor', label: 'Text colour', default: '', demoOnly: true },
  ],
  usage: `import { GlitchText } from '@/components/ui/glitch-text'

export function Example() {
  return <GlitchText as="h2" text="Signal lost" trigger="hover" />
}`,
  related: ['text-scramble', 'wave-text', 'shimmer-text'],
}
