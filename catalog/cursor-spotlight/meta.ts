import type { ComponentMeta } from '../types'

export const cursorSpotlight: ComponentMeta = {
  name: 'cursor-spotlight',
  title: 'Cursor Spotlight',
  description: 'A soft light follows the pointer across a section. It stays centred on touch screens.',
  category: 'cursor',
  addedIn: '0.1.0',
  dependencies: [],
  registryDependencies: ['utils', 'use-fine-pointer', 'use-motion-safe'],
  files: [{ path: 'registry/ui/cursor-spotlight.tsx', type: 'registry:ui' }],
  props: [
    { name: 'children', type: 'ReactNode', description: 'Content above the light.' },
    { name: 'size', type: 'number', default: '400', description: 'Diameter of the light in pixels.' },
    { name: 'color', type: 'string', default: "'#a3e635'", description: 'Any CSS colour.' },
    { name: 'intensity', type: 'number', default: '0.25', description: '0 to 1.' },
    { name: 'falloff', type: 'number', default: '70', description: 'Where the light has faded out, as a share of the size from 0 to 100.' },
  ],
  controls: [
    { type: 'range', prop: 'size', label: 'Size', min: 100, max: 900, step: 50, default: 400 },
    { type: 'range', prop: 'intensity', label: 'Intensity', min: 0.05, max: 1, step: 0.05, default: 0.25 },
    { type: 'color', prop: 'color', label: 'Colour', default: '#a3e635' },
    { type: 'range', prop: 'falloff', label: 'Falloff', min: 10, max: 100, step: 5, default: 70 },
  ],
  snippet: { children: '<p>Move your mouse here</p>' },
  usage: `import { CursorSpotlight } from '@/components/ui/cursor-spotlight'

export function Example() {
  return (
    <CursorSpotlight className="rounded-2xl p-12">
      <h2>Look closer</h2>
    </CursorSpotlight>
  )
}`,
  related: ['tilt-card'],
}
