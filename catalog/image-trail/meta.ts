import type { ComponentMeta } from '../types'

export const imageTrail: ComponentMeta = {
  name: 'image-trail',
  title: 'Image Trail',
  description: 'Pictures bloom along the path of the pointer. Touch screens get a still arrangement.',
  category: 'cursor',
  addedIn: '0.1.0',
  dependencies: [],
  registryDependencies: ['utils', 'use-fine-pointer', 'use-motion-safe'],
  files: [{ path: 'registry/ui/image-trail.tsx', type: 'registry:ui' }],
  props: [
    { name: 'images', type: 'string[]', description: 'Picture addresses, used in turn.' },
    { name: 'spacing', type: 'number', default: '80', description: 'Pointer travel between pictures, in pixels.' },
    { name: 'lifetime', type: 'number', default: '800', description: 'How long each picture stays, in milliseconds.' },
    { name: 'max', type: 'number', default: '8', description: 'Most pictures on screen at once.' },
  ],
  controls: [
    { type: 'range', prop: 'spacing', label: 'Spacing', min: 20, max: 200, step: 10, default: 80 },
    { type: 'range', prop: 'lifetime', label: 'Lifetime (ms)', min: 200, max: 2000, step: 100, default: 800 },
    { type: 'range', prop: 'max', label: 'Max pictures', min: 1, max: 16, step: 1, default: 8 },
  ],
  snippet: { attributes: 'images={images}' },
  usage: `import { ImageTrail } from '@/components/ui/image-trail'

const images = ['/one.jpg', '/two.jpg', '/three.jpg']

export function Example() {
  return <ImageTrail images={images} className="h-96" />
}`,
  related: ['cursor-spotlight', 'image-dissolve'],
}
