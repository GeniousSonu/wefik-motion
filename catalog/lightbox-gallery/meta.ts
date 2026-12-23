import type { ComponentMeta } from '../types'

export const lightboxGallery: ComponentMeta = {
  name: 'lightbox-gallery',
  title: 'Lightbox Gallery',
  category: 'media',
  description: 'A grid of thumbnails that opens each image full screen in a native dialog, navigable with keys and next/previous buttons.',
  addedIn: '0.4.0',
  tags: ['lightbox', 'photo gallery', 'full screen image', 'dialog', 'masonry', 'gallery grid'],
  about: {
    use: 'Portfolio pages, event photo collections, and product images where the user needs to inspect pictures closely. The dialog is native, so the browser handles the backdrop, focus trap, and scrolling. Use thumbnails for the grid to keep the page fast; pass the full-size URL separately for the lightbox view. Keep the grid to twelve or fewer images; beyond that, add pagination.',
    how: 'Thumbnails are keyboard-accessible buttons. Opening one calls dialog.showModal(), which gives a native focus trap and ::backdrop. Arrow keys cycle the visible image; Escape calls close() on the dialog element. The active image is tracked in React state; dialog show/hide is driven in a useEffect synced to that state so the ref stays stable.',
  },
  dependencies: [],
  registryDependencies: ['utils'],
  files: [{ path: 'registry/ui/lightbox-gallery.tsx', type: 'registry:ui' }],
  props: [
    { name: 'images', type: 'LightboxImage[]', description: 'Images with src, alt, and optional thumb.' },
    { name: 'columns', type: 'number', default: '3', description: 'Number of columns in the grid.' },
    { name: 'gap', type: 'number', default: '8', description: 'Gap between thumbnails in px.' },
    { name: 'radius', type: 'number', default: '8', description: 'Corner radius of thumbnails in px.' },
  ],
  controls: [
    { type: 'range', prop: 'columns', label: 'Columns', min: 2, max: 5, step: 1, default: 3 },
    { type: 'range', prop: 'gap', label: 'Gap (px)', min: 2, max: 20, step: 2, default: 8 },
    { type: 'range', prop: 'radius', label: 'Radius (px)', min: 0, max: 20, step: 2, default: 8 },
  ],
  playable: true,
  snippet: {
    children: `images={[
    { src: '/images/landscapes/rolling-meadows.webp', alt: 'Rolling meadows' },
    { src: '/images/landscapes/heather-mist.webp', alt: 'Heather and mist' },
    { src: '/images/mountains/snow-summit.webp', alt: 'Snow summit' },
  ]}`,
  },
  usage: `import { LightboxGallery } from '@/components/ui/lightbox-gallery'

export function Example() {
  return (
    <LightboxGallery
      columns={3}
      images={[
        { src: '/images/landscapes/rolling-meadows.webp', alt: 'Rolling meadows' },
        { src: '/images/landscapes/heather-mist.webp', alt: 'Heather and mist' },
        { src: '/images/mountains/snow-summit.webp', alt: 'Snow summit' },
        { src: '/images/landscapes/golden-terraces.webp', alt: 'Golden terraces' },
        { src: '/images/mountains/rocky-spires.webp', alt: 'Rocky spires' },
        { src: '/images/landscapes/storm-valley.webp', alt: 'Storm valley' },
      ]}
    />
  )
}`,
  related: ['compare-slider', 'ken-burns', 'image-accordion'],
}
