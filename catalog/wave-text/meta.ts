import type { ComponentMeta } from '../types'

export const waveText: ComponentMeta = {
  name: 'wave-text',
  title: 'Wave Text',
  description: 'Letters that bob up and down in a rolling wave, all the time or when the pointer arrives.',
  category: 'text',
  addedIn: '0.3.0',
  tags: ['bouncing letters', 'wavy text', 'rainbow text', 'playful heading', 'hover bounce', 'kids ui'],
  about: {
    use: 'A cheerful touch for places that are allowed to be silly: a party invitation site, a game\'s title screen, a Thanks for signing up message. Use the hover trigger for links in a footer. On serious product copy it looks childish, and Character Reveal gives movement that ends.',
    how: 'Every letter is an inline-block span running the same CSS keyframe, offset by its index times stagger, so the wave rolls along without any JavaScript timing. Only transforms animate. The loop pauses off screen. Spectrum mode assigns hues by position. With the hover trigger, touch screens have no true hover, and reduced motion keeps the letters flat.',
  },
  dependencies: [],
  registryDependencies: ['utils', 'use-on-screen'],
  files: [{ path: 'registry/ui/wave-text.tsx', type: 'registry:ui' }],
  props: [
    { name: 'text', type: 'string', description: 'The words to show.' },
    { name: 'amplitude', type: 'number', default: "0.3", description: 'How high the letters rise, in em.' },
    { name: 'speed', type: 'number', default: "1.6", description: 'Seconds one wave takes.' },
    { name: 'stagger', type: 'number', default: "0.07", description: 'Seconds between one letter and the next.' },
    { name: 'trigger', type: "'loop' | 'hover'", default: "'loop'", description: 'Wave all the time, or only while the pointer is over the text.' },
    { name: 'spectrum', type: 'boolean', default: "false", description: 'Give each letter its own colour along the rainbow.' },
    { name: 'as', type: 'ElementType', default: "'span'", description: 'Element to render.' },
  ],
  controls: [
    { type: 'text', prop: 'text', label: 'Text', default: 'Feel the wave' },
    { type: 'range', prop: 'amplitude', label: 'Height (em)', min: 0.1, max: 0.8, step: 0.05, default: 0.3 },
    { type: 'range', prop: 'speed', label: 'Speed (s)', min: 0.6, max: 4, step: 0.1, default: 1.6 },
    { type: 'range', prop: 'stagger', label: 'Stagger (s)', min: 0.02, max: 0.2, step: 0.01, default: 0.07 },
    { type: 'select', prop: 'trigger', label: 'Trigger', options: ['loop', 'hover'], default: 'loop' },
    { type: 'boolean', prop: 'spectrum', label: 'Rainbow', default: false },
    { type: 'range', prop: 'fontSize', label: 'Font size', min: 16, max: 96, step: 2, default: 32, demoOnly: true },
    { type: 'color', prop: 'textColor', label: 'Text colour', default: '', demoOnly: true },
  ],
  usage: `import { WaveText } from '@/components/ui/wave-text'

export function Example() {
  return <WaveText as="h2" text="Feel the wave" spectrum />
}`,
  related: ['shimmer-text', 'character-reveal', 'glitch-text'],
}
