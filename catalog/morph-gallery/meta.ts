import type { ComponentMeta } from '../types'

export const morphGallery: ComponentMeta = {
  name: 'morph-gallery',
  title: 'Morph Gallery',
  description: 'A full-bleed image gallery where each picture melts into the next. Its bright parts arrive first, the old picture is pulled away in the direction of travel, and a thin line of light runs along the seam. One WebGL shader, with arrows, thumbnails and arrow keys.',
  category: 'galleries',
  addedIn: '0.3.0',
  tags: ['image slider', 'liquid transition', 'webgl carousel', 'displacement', 'slideshow', 'lookbook'],
  about: {
    use: 'A showpiece for photography portfolios, fashion lookbooks, travel or property pages, where a few large pictures should flow into one another. Give it high-quality images served with CORS headers. It shows one picture at a time, so visitors comparing many products need a grid. Image Dissolve is the scroll-driven alternative.',
    how: 'Pictures are uploaded once as WebGL textures and a shader uses slow noise, raised where the incoming image is bright, to decide what melts first. Frames are drawn only during a transition. Arrows, thumbnails and arrow keys drive it; there is no swipe or autoplay. Without WebGL, or with reduced motion, images simply change.',
  },
  fill: true,
  dependencies: [],
  registryDependencies: ['utils', 'use-motion-safe', 'shader'],
  files: [{ path: 'registry/ui/morph-gallery.tsx', type: 'registry:ui' }],
  props: [
    { name: 'items', type: '{ src: string; alt: string; thumb?: string }[]', description: 'The pictures, in order. Each needs a description; thumb is an optional smaller copy for the thumbnail.' },
    { name: 'defaultIndex', type: 'number', default: '0', description: 'Which picture shows first.' },
    { name: 'loop', type: 'boolean', default: 'true', description: 'Past the last picture comes the first again, and before the first the last.' },
    { name: 'duration', type: 'number', default: '1.4', description: 'How long one picture takes to melt into the next, in seconds.' },
    { name: 'scale', type: 'number', default: '3', description: 'How big the melting shapes are. Larger numbers make smaller, busier shapes.' },
    { name: 'thumbnails', type: 'boolean', default: 'true', description: 'Show a row of thumbnails along the bottom when the gallery is wide enough.' },
    { name: 'label', type: 'string', default: "'Gallery'", description: 'What a screen reader calls the gallery.' },
    { name: 'onChange', type: '(index: number) => void', description: 'Called with the new index whenever the picture changes.' },
  ],
  controls: [
    { type: 'range', prop: 'duration', label: 'Duration (s)', min: 0.4, max: 3, step: 0.1, default: 1.4 },
    { type: 'range', prop: 'scale', label: 'Shape scale', min: 1, max: 8, step: 0.5, default: 3 },
    { type: 'boolean', prop: 'loop', label: 'Loop', default: true },
    { type: 'boolean', prop: 'thumbnails', label: 'Thumbnails', default: true },
  ],
  usage: `import { MorphGallery } from '@/components/ui/morph-gallery'

const items = [
  { src: '/images/one.webp', alt: 'Mountains at dusk' },
  { src: '/images/two.webp', alt: 'A lake under cloud' },
]

export function Example() {
  return <MorphGallery items={items} className="h-[70vh] rounded-2xl" />
}`,
  related: ['image-dissolve', 'image-trail'],
}
