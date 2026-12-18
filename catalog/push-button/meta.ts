import type { ComponentMeta } from '../types'

export const pushButton: ComponentMeta = {
  name: 'push-button',
  title: '3D Push Button',
  description: 'A key with real depth that sinks while you hold it, by pointer or keyboard.',
  category: 'buttons',
  addedIn: '0.1.0',
  dependencies: [],
  registryDependencies: ['utils'],
  files: [{ path: 'registry/ui/push-button.tsx', type: 'registry:ui' }],
  props: [
    { name: 'children', type: 'ReactNode', description: 'Button label.' },
    { name: 'depth', type: 'number', default: '6', description: "Height of the key's edge in pixels." },
    { name: 'variant', type: "'auto' | 'light' | 'dark'", default: "'auto'", description: 'Colour scheme. Auto is a dark key on light pages and a light key on dark ones.' },
    { name: 'disabled', type: 'boolean', default: 'false', description: 'Stops clicks and pressing.' },
    { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", description: 'Overall size of the button.' },
    { name: 'shape', type: "'rounded' | 'pill' | 'square'", default: "'rounded'", description: 'Rounded corners, a full pill or sharp corners.' },
    { name: 'color', type: 'string', description: 'Colour of the key, as a hex value. Its edge is a darker shade of it.' },
    { name: 'textColor', type: 'string', description: 'Label colour. Chosen for contrast with color when left out.' },
    { name: 'weight', type: "'normal' | 'medium' | 'semibold' | 'bold'", default: "'semibold'", description: 'Label weight.' },
  ],
  controls: [
    { type: 'text', prop: 'children', label: 'Label', default: 'Press me' },
    { type: 'range', prop: 'depth', label: 'Depth', min: 2, max: 12, step: 1, default: 6 },
    { type: 'select', prop: 'variant', label: 'Variant', options: ['auto', 'light', 'dark'], default: 'auto' },
    { type: 'boolean', prop: 'disabled', label: 'Disabled', default: false },
    { type: 'select', prop: 'size', label: 'Size', options: ['sm', 'md', 'lg'], default: 'md' },
    { type: 'select', prop: 'shape', label: 'Shape', options: ['rounded', 'pill', 'square'], default: 'rounded' },
    { type: 'color', prop: 'color', label: 'Colour', default: '' },
    { type: 'color', prop: 'textColor', label: 'Text colour', default: '' },
    { type: 'select', prop: 'weight', label: 'Weight', options: ['normal', 'medium', 'semibold', 'bold'], default: 'semibold' },
  ],
  usage: `import { PushButton } from '@/components/ui/push-button'

export function Example() {
  return <PushButton depth={8}>Save</PushButton>
}`,
  related: ['magnetic-button', 'liquid-metal-button'],
}
