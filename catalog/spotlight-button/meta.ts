import type { ComponentMeta } from '../types'

export const spotlightButton: ComponentMeta = {
  name: 'spotlight-button',
  title: 'Spotlight Button',
  description: 'A button that lights up under the pointer, on its border and a little inside it.',
  category: 'buttons',
  addedIn: '0.3.0',
  dependencies: [],
  registryDependencies: ['utils'],
  files: [{ path: 'registry/ui/spotlight-button.tsx', type: 'registry:ui' }],
  props: [
    { name: 'children', type: 'ReactNode', description: 'Button label.' },
    { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", description: 'Overall size of the button.' },
    { name: 'shape', type: "'pill' | 'rounded' | 'square'", default: "'rounded'", description: 'Corner style.' },
    { name: 'color', type: 'string', description: 'Colour of the light that follows the pointer, as a hex value. Follows the theme when left out.' },
    { name: 'radius', type: 'number', default: "90", description: 'Radius of the light in pixels.' },
    { name: 'disabled', type: 'boolean', default: 'false', description: 'Blocks clicks and dims the button.' },
  ],
  controls: [
    { type: 'text', prop: 'children', label: 'Label', default: 'Explore' },
    { type: 'select', prop: 'size', label: 'Size', options: ['sm', 'md', 'lg'], default: 'md' },
    { type: 'select', prop: 'shape', label: 'Shape', options: ['pill', 'rounded', 'square'], default: 'rounded' },
    { type: 'color', prop: 'color', label: 'Light colour', default: '' },
    { type: 'range', prop: 'radius', label: 'Radius', min: 40, max: 200, step: 10, default: 90 },
    { type: 'boolean', prop: 'disabled', label: 'Disabled', default: false },
  ],
  usage: `'use client'

import { SpotlightButton } from '@/components/ui/spotlight-button'

export function Example() {
  return <SpotlightButton onClick={() => console.log('clicked')}>Explore</SpotlightButton>
}`,
  related: ['orbit-button', 'chrome-button', 'magnetic-button'],
}
