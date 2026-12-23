import type { ComponentMeta } from '../types'

export const zoomLens: ComponentMeta = {
  name: 'zoom-lens',
  title: 'Zoom Lens',
  category: 'media',
  description: 'A circular magnifier that follows the pointer, showing a zoomed region of the image underneath.',
  addedIn: '0.4.0',
  tags: ['magnifier', 'loupe', 'zoom image', 'product zoom', 'detail view', 'hover zoom'],
  about: {
    use: 'Product detail pages and macro photography galleries benefit most. The lens appears only when the pointer is over the image, keeping the layout calm at a glance. On touch, hold your finger down to bring up the lens and drag to explore, a useful alternative to pinch-to-zoom in controlled contexts. Avoid very busy backgrounds, since the lens draws immediate attention.',
    how: 'The lens is a fixed-size circle positioned absolutely with transform: translate(-50%, -50%) so it centres on the cursor. Inside it, the same image is sized at zoom × original and translated to show the right region, calculated from the pointer position relative to the outer image rect. All writes go through element.style with no React state changes per move.',
  },
  dependencies: [],
  registryDependencies: ['utils', 'use-fine-pointer'],
  files: [{ path: 'registry/ui/zoom-lens.tsx', type: 'registry:ui' }],
  props: [
    { name: 'src', type: 'string', description: 'URL of the image to magnify.' },
    { name: 'alt', type: 'string', default: "''", description: 'Alt text for the image.' },
    { name: 'lensSize', type: 'number', default: '150', description: 'Diameter of the lens in px.' },
    { name: 'zoom', type: 'number', default: '3', description: 'Magnification factor.' },
  ],
  controls: [
    { type: 'range', prop: 'lensSize', label: 'Lens size (px)', min: 80, max: 280, step: 10, default: 150 },
    { type: 'range', prop: 'zoom', label: 'Zoom factor', min: 1.5, max: 6, step: 0.5, default: 3 },
  ],
  playable: true,
  usage: `import { ZoomLens } from '@/components/ui/zoom-lens'

export function Example() {
  return (
    <ZoomLens
      src="/images/macro/snowflake.webp"
      alt="Dewdrop on a leaf"
      lensSize={160}
      zoom={3}
      className="w-full max-w-sm rounded-xl"
      style={{ height: 320 }}
    />
  )
}`,
  related: ['compare-slider', 'lightbox-gallery', 'image-accordion'],
}
