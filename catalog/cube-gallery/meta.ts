import type { ComponentMeta } from '../types'

export const cubeGallery: ComponentMeta = {
  name: 'cube-gallery',
  title: 'Cube Gallery',
  description: 'Six pictures on the faces of a cube you can spin with a finger, step through with arrows, or leave to turn.',
  category: 'three-d',
  addedIn: '0.4.0',
  tags: ['cube', '3d gallery', 'image cube', 'rotate cube', 'photo gallery', 'css 3d'],
  about: {
    use: 'For a small set that belongs together, where handling the thing is part of the pleasure: six views of a product, six stops on a trip, an album cover and its details. It holds exactly six, so it is a toy with limits. When people need to compare pictures or see many of them, Lightbox Gallery or Coverflow will serve them better.',
    how: 'Six images are placed in CSS 3D around a centre and the whole cube is turned by one transform, with no canvas or 3D library. Dragging turns it directly and a throw keeps going until friction stops it. Buttons and arrow keys turn it the shortest way to the next face, and the name of that face is announced. It drifts only while in view. With reduced motion it jumps straight to each face and never drifts.',
  },
  dependencies: [],
  registryDependencies: ['utils', 'use-motion-safe', 'use-on-screen', 'wasp'],
  files: [{ path: 'registry/ui/cube-gallery.tsx', type: 'registry:ui' }],
  props: [
    { name: 'faces', type: 'CubeFace[]', description: 'Six pictures as { src, alt }, in the order front, right, back, left, top, bottom.' },
    { name: 'size', type: 'number', default: '260', description: 'Length of an edge in pixels. It shrinks on narrow screens.' },
    { name: 'drift', type: 'number', default: '12', description: 'Degrees a second it turns while nobody touches it.' },
    { name: 'radius', type: 'number', default: '6', description: 'Rounded corners of each face, in pixels.' },
    { name: 'label', type: 'string', default: '\'Picture cube\'', description: 'What it is called for screen readers.' },
  ],
  controls: [
    { type: 'range', prop: 'size', label: 'Size', min: 120, max: 360, step: 10, default: 260 },
    { type: 'range', prop: 'drift', label: 'Drift (deg/s)', min: -60, max: 60, step: 2, default: 12 },
    { type: 'range', prop: 'radius', label: 'Corners', min: 0, max: 60, step: 2, default: 6 },
  ],
  usage: `import { CubeGallery } from '@/components/ui/cube-gallery'

const names = ['Harbour', 'Market', 'Chapel', 'Old town', 'Roofs', 'Tiles']

export function Example() {
  return <CubeGallery faces={names.map((alt, index) => ({ src: \`/photos/\${index + 1}.jpg\`, alt }))} />
}`,
  related: ['carousel-ring', 'coverflow', 'lightbox-gallery'],
}
