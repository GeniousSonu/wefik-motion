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
    { name: 'variant', type: "'accent' | 'dark'", default: "'accent'", description: 'Colour scheme.' },
    { name: 'disabled', type: 'boolean', default: 'false', description: 'Stops clicks and pressing.' },
  ],
  controls: [
    { type: 'text', prop: 'children', label: 'Label', default: 'Press me' },
    { type: 'range', prop: 'depth', label: 'Depth', min: 2, max: 12, step: 1, default: 6 },
    { type: 'select', prop: 'variant', label: 'Variant', options: ['accent', 'dark'], default: 'accent' },
    { type: 'boolean', prop: 'disabled', label: 'Disabled', default: false },
  ],
  usage: `import { PushButton } from '@/components/ui/push-button'

export function Example() {
  return <PushButton depth={8}>Save</PushButton>
}`,
  related: ['magnetic-button', 'liquid-metal-button'],
}
