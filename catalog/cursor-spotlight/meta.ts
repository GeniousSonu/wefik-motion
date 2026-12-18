import type { ComponentMeta } from '../types'

export const cursorSpotlight: ComponentMeta = {
  name: 'cursor-spotlight',
  title: 'Cursor Spotlight',
  description: 'A light glides after the pointer and uncovers a fine grid beneath it. It stays centred on touch screens.',
  category: 'cursor',
  addedIn: '0.1.0',
  playable: true,
  dependencies: [],
  registryDependencies: ['utils', 'use-fine-pointer', 'use-motion-safe'],
  files: [{ path: 'registry/ui/cursor-spotlight.tsx', type: 'registry:ui' }],
  props: [
    { name: 'children', type: 'ReactNode', description: 'Content above the light.' },
    { name: 'size', type: 'number', default: '260', description: 'Diameter of the light in pixels.' },
    { name: 'color', type: 'string', description: 'Any CSS colour. The surrounding text colour when left out, so it is white on dark pages and black on light ones.' },
    { name: 'intensity', type: 'number', default: '0.25', description: '0 to 1.' },
    { name: 'falloff', type: 'number', default: '70', description: 'Where the light has faded out, as a share of the size from 0 to 100.' },
    { name: 'pattern', type: "'grid' | 'dots' | 'none'", default: "'grid'", description: 'A pattern that is only visible under the light, as if the light were uncovering it.' },
  ],
  controls: [
    { type: 'range', prop: 'size', label: 'Size', min: 100, max: 900, step: 20, default: 260 },
    { type: 'range', prop: 'intensity', label: 'Intensity', min: 0.05, max: 1, step: 0.05, default: 0.25 },
    { type: 'color', prop: 'color', label: 'Colour', default: '' },
    { type: 'range', prop: 'falloff', label: 'Falloff', min: 10, max: 100, step: 5, default: 70 },
    { type: 'select', prop: 'pattern', label: 'Pattern', options: ['grid', 'dots', 'none'], default: 'grid' },
  ],
  snippet: { children: '<p>Move your mouse here</p>' },
  usage: `import { CursorSpotlight } from '@/components/ui/cursor-spotlight'

export function Example() {
  return (
    <CursorSpotlight className="rounded-2xl p-12" pattern="grid">
      <h2>Look closer</h2>
    </CursorSpotlight>
  )
}`,
  related: ['image-trail'],
}
