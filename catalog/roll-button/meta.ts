import type { ComponentMeta } from '../types'

export const rollButton: ComponentMeta = {
  name: 'roll-button',
  title: 'Roll Button',
  description: 'A pill whose label rolls up to a twin and whose arrow slides through its chip on hover.',
  category: 'buttons',
  addedIn: '0.3.0',
  dependencies: [],
  registryDependencies: ['utils'],
  files: [{ path: 'registry/ui/roll-button.tsx', type: 'registry:ui' }],
  props: [
    { name: 'children', type: 'string', description: 'Button label. The text is repeated so it can roll.' },
    { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", description: 'Overall size of the button.' },
    { name: 'shape', type: "'pill' | 'rounded' | 'square'", default: "'pill'", description: 'Corner style.' },
    { name: 'color', type: 'string', description: 'Fill colour, as a hex value. Black on light pages and white on dark ones when left out.' },
    { name: 'arrow', type: 'boolean', default: "true", description: 'Show the round arrow chip.' },
    { name: 'disabled', type: 'boolean', default: 'false', description: 'Blocks clicks and dims the button.' },
  ],
  controls: [
    { type: 'text', prop: 'children', label: 'Label', default: 'Start now' },
    { type: 'select', prop: 'size', label: 'Size', options: ['sm', 'md', 'lg'], default: 'md' },
    { type: 'select', prop: 'shape', label: 'Shape', options: ['pill', 'rounded', 'square'], default: 'pill' },
    { type: 'color', prop: 'color', label: 'Colour', default: '' },
    { type: 'boolean', prop: 'arrow', label: 'Arrow', default: true },
    { type: 'boolean', prop: 'disabled', label: 'Disabled', default: false },
  ],
  usage: `'use client'

import { RollButton } from '@/components/ui/roll-button'

export function Example() {
  return <RollButton onClick={() => console.log('clicked')}>Start now</RollButton>
}`,
  related: ['sheen-button', 'chevron-button', 'magnetic-button'],
}
