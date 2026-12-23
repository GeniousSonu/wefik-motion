import type { ComponentMeta } from '../types'

export const chevronButton: ComponentMeta = {
  name: 'chevron-button',
  title: 'Chevron Button',
  description: 'A dark button with a chip of waving dots that slides open to cover it on hover.',
  category: 'buttons',
  addedIn: '0.3.0',
  tags: ['hover reveal', 'arrow button', 'sliding background', 'dot animation', 'next step', 'cta'],
  about: {
    use: 'Works well for moving forwards: Continue at the end of an onboarding step, or Read the docs beside a product headline. The chip sliding over the label is the whole effect, so it needs a pointer to pay off. Where most visitors are on phones, or the label must stay readable while hovered, choose Roll Button.',
    how: 'Pure CSS and SVG: two columns of dots per chevron pulse on staggered keyframes injected once into the page, and the chip animates its width on hover or keyboard focus. Only clsx and tailwind-merge helpers come with it, no animation library. The dots keep looping while the button exists. Reduced motion stops them and makes the chip jump without a transition.',
  },
  dependencies: [],
  registryDependencies: ['utils'],
  files: [{ path: 'registry/ui/chevron-button.tsx', type: 'registry:ui' }],
  props: [
    { name: 'label', type: 'string', default: "'Book a demo'", description: 'Button label. Children work too.' },
    { name: 'accentFrom', type: 'string', default: "'#d4d4d4'", description: 'Top colour of the sliding chip, as a hex value.' },
    { name: 'accentTo', type: 'string', default: "'#a3a3a3'", description: 'Bottom colour of the sliding chip, as a hex value.' },
    { name: 'dotColor', type: 'string', default: "'#0f0f0f'", description: 'Colour of the dots on the chip.' },
    { name: 'width', type: 'number', default: '144', description: 'Width of the button in pixels.' },
    { name: 'shape', type: "'rounded' | 'pill' | 'square'", default: "'rounded'", description: 'Corner style.' },
    { name: 'speed', type: 'number', default: '1.4', description: 'Seconds one pass of the dot wave takes.' },
    { name: 'disabled', type: 'boolean', default: 'false', description: 'Blocks clicks and dims the button.' },
  ],
  controls: [
    { type: 'text', prop: 'label', label: 'Label', default: 'Book a demo' },
    { type: 'color', prop: 'accentFrom', label: 'Chip top', default: '#d4d4d4' },
    { type: 'color', prop: 'accentTo', label: 'Chip bottom', default: '#a3a3a3' },
    { type: 'color', prop: 'dotColor', label: 'Dot colour', default: '#0f0f0f' },
    { type: 'range', prop: 'width', label: 'Width', min: 112, max: 280, step: 4, default: 144 },
    { type: 'select', prop: 'shape', label: 'Shape', options: ['rounded', 'pill', 'square'], default: 'rounded' },
    { type: 'range', prop: 'speed', label: 'Wave speed (s)', min: 0.6, max: 3, step: 0.1, default: 1.4 },
    { type: 'boolean', prop: 'disabled', label: 'Disabled', default: false },
  ],
  usage: `'use client'

import { ChevronButton } from '@/components/ui/chevron-button'

export function Example() {
  return <ChevronButton label="Book a demo" onClick={() => console.log('clicked')} />
}`,
  related: ['chrome-button', 'liquid-metal-button', 'push-button'],
}
