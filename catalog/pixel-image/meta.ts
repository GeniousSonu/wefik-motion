import type { ComponentMeta } from '../types'

export const pixelImage: ComponentMeta = {
  name: 'pixel-image',
  title: 'Pixel Image',
  description: 'A picture that arrives in large square blocks and sharpens step by step.',
  category: 'media',
  addedIn: '0.4.0',
  tags: ['pixelate', 'mosaic effect', '8-bit', 'image reveal', 'canvas image'],
  about: {
    use: 'For portraits on a team page, covers in a music or games site, or a teaser that should not give itself away at once. The blocks suggest something is loading even when it is already there, so use it as style and keep it under two seconds. For a real wait, Veil Loader shows progress. For a softer change, use Image Dissolve.',
    how: 'The picture is drawn very small on a hidden canvas and scaled up without smoothing, so each block is the true average of its area. The size halves at each step until the real image takes over. That image is in the page all along, for screen readers, saving and search. On touch, the hover version sharpens on tap. With reduced motion the picture is simply shown.',
  },
  dependencies: [],
  registryDependencies: ['utils', 'use-motion-safe', 'use-on-screen', 'wasp'],
  files: [{ path: 'registry/ui/pixel-image.tsx', type: 'registry:ui' }],
  props: [
    { name: 'src', type: 'string', description: 'Address of the picture. On your own site, or served with CORS headers.' },
    { name: 'alt', type: 'string', description: 'What the picture shows.' },
    { name: 'trigger', type: '\'view\' | \'hover\'', default: '\'view\'', description: 'What brings it into focus.' },
    { name: 'coarse', type: 'number', default: '64', description: 'Size of the first blocks in pixels.' },
    { name: 'duration', type: 'number', default: '1.4', description: 'Seconds from the first blocks to the finished picture.' },
  ],
  controls: [
    { type: 'select', prop: 'trigger', label: 'Sharpens on', options: ['view', 'hover'], default: 'view' },
    { type: 'range', prop: 'coarse', label: 'First blocks (px)', min: 8, max: 160, step: 4, default: 64 },
    { type: 'range', prop: 'duration', label: 'Duration (s)', min: 0.3, max: 4, step: 0.1, default: 1.4 },
    { type: 'select', prop: 'picture', label: 'Picture', options: ['gerbera', 'cosmos', 'warm-daisies', 'aster-bloom'], default: 'gerbera', demoOnly: true },
  ],
  playable: true,
  usage: `import { PixelImage } from '@/components/ui/pixel-image'

export function Example() {
  return <PixelImage src="/photos/portrait.jpg" alt="Ines at the workbench" className="aspect-square w-80 rounded-xl" />
}`,
  related: ['image-dissolve', 'veil-loader', 'mask-reveal'],
}
