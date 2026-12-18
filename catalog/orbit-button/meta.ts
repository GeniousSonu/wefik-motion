import type { ComponentMeta } from '../types'

export const orbitButton: ComponentMeta = {
  name: 'orbit-button',
  title: 'Orbit Button',
  description: 'A button with a point of light that circles its border, in the colours of your theme.',
  category: 'buttons',
  addedIn: '0.3.0',
  dependencies: [],
  registryDependencies: ['utils'],
  files: [{ path: 'registry/ui/orbit-button.tsx', type: 'registry:ui' }],
  props: [
    { name: 'children', type: 'ReactNode', description: 'Button label.' },
    { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", description: 'Overall size of the button.' },
    { name: 'shape', type: "'pill' | 'rounded' | 'square'", default: "'pill'", description: 'Corner style.' },
    { name: 'color', type: 'string', description: 'Head of the light that circles the border, as a hex value. Follows the theme when left out.' },
    { name: 'colorTo', type: 'string', description: 'Fading tail of the light, as a hex value.' },
    { name: 'speed', type: 'number', default: "3", description: 'Seconds for one lap.' },
    { name: 'border', type: 'number', default: "2", description: 'Thickness of the border in pixels.' },
    { name: 'disabled', type: 'boolean', default: 'false', description: 'Blocks clicks and dims the button.' },
  ],
  controls: [
    { type: 'text', prop: 'children', label: 'Label', default: 'Get started' },
    { type: 'select', prop: 'size', label: 'Size', options: ['sm', 'md', 'lg'], default: 'md' },
    { type: 'select', prop: 'shape', label: 'Shape', options: ['pill', 'rounded', 'square'], default: 'pill' },
    { type: 'color', prop: 'color', label: 'Light colour', default: '' },
    { type: 'color', prop: 'colorTo', label: 'Tail colour', default: '' },
    { type: 'range', prop: 'speed', label: 'Lap time (s)', min: 1, max: 8, step: 0.5, default: 3 },
    { type: 'range', prop: 'border', label: 'Border', min: 1, max: 6, step: 1, default: 2 },
    { type: 'boolean', prop: 'disabled', label: 'Disabled', default: false },
  ],
  usage: `'use client'

import { OrbitButton } from '@/components/ui/orbit-button'

export function Example() {
  return <OrbitButton onClick={() => console.log('clicked')}>Get started</OrbitButton>
}`,
  related: ['spotlight-button', 'sheen-button', 'chrome-button'],
}
