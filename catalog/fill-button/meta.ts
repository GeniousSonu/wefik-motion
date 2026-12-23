import type { ComponentMeta } from '../types'

export const fillButton: ComponentMeta = {
  name: 'fill-button',
  title: 'Fill Button',
  description: 'A bordered button where a solid colour floods in from wherever the pointer entered and drains back out where it left.',
  category: 'buttons',
  addedIn: '0.4.0',
  tags: ['hover fill', 'reveal button', 'pointer origin', 'flood fill', 'clip-path', 'border button'],
  about: {
    use: 'Good for call-to-action links where you want a physical, tangible feel without a heavy button, the fill originates at the cursor so it feels like the button is reacting to the user, not just toggling a state. Avoid it in long lists of similar actions where the animation competes for attention.',
    how: 'Two CSS variables track the pointer position as percentages of the button width and height. A child element covers the button with the fill colour, and clip-path: circle() transitions from 0% to 150% around that origin. On leave the variables update to the exit point first, so the circle collapses inward from where the cursor left. No JS runs in a rAF loop; layout is never read during animation.',
  },
  dependencies: [],
  registryDependencies: ['utils'],
  files: [{ path: 'registry/ui/fill-button.tsx', type: 'registry:ui' }],
  props: [
    { name: 'fillColor', type: 'string', default: "'#171717'", description: 'Colour that floods in on hover, as any CSS colour.' },
    { name: 'fillTextColor', type: 'string', default: "'#ffffff'", description: 'Text colour while the fill covers the button.' },
    { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", description: 'Overall size of the button.' },
    { name: 'shape', type: "'pill' | 'rounded' | 'square'", default: "'rounded'", description: 'Corner style.' },
    { name: 'disabled', type: 'boolean', default: 'false', description: 'Blocks clicks and dims the button.' },
  ],
  controls: [
    { type: 'color', prop: 'fillColor', label: 'Fill colour', default: '#171717' },
    { type: 'color', prop: 'fillTextColor', label: 'Text on fill', default: '#ffffff' },
    { type: 'select', prop: 'size', label: 'Size', options: ['sm', 'md', 'lg'], default: 'md' },
    { type: 'select', prop: 'shape', label: 'Shape', options: ['pill', 'rounded', 'square'], default: 'rounded' },
    { type: 'boolean', prop: 'disabled', label: 'Disabled', default: false },
  ],
  usage: `'use client'

import { FillButton } from '@/components/ui/fill-button'

export function Example() {
  return (
    <FillButton fillColor="#2563eb" fillTextColor="#fff" onClick={() => console.log('clicked')}>
      Get started
    </FillButton>
  )
}`,
  related: ['draw-button', 'glow-button', 'sheen-button'],
}
