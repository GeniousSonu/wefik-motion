import type { ComponentMeta } from '../types'

export const compareSlider: ComponentMeta = {
  name: 'compare-slider',
  title: 'Compare Slider',
  category: 'media',
  description: 'A before-and-after slider with a draggable, keyboard-operable handle to reveal two versions of an image.',
  addedIn: '0.4.0',
  tags: ['before after', 'image comparison', 'diff slider', 'reveal', 'split view', 'retouching'],
  about: {
    use: 'Show a photo before and after editing, a site redesign, an AI-enhanced image, or any two versions of the same scene. Works horizontally or vertically. Add labels to tell visitors which side is which; keep both images the same dimensions so there is no layout jump. The aria role is "slider" so screen readers can operate it with the keyboard.',
    how: 'The after image is in an absolutely-positioned container clipped with clip-path inset, updated via a CSS custom property on pointermove or keyboard events. All writes avoid setState, the value is committed to state only when needed to sync the ARIA attribute. The handle uses setPointerCapture so dragging outside the bounds works cleanly on both mouse and touch.',
  },
  dependencies: [],
  registryDependencies: ['utils'],
  files: [{ path: 'registry/ui/compare-slider.tsx', type: 'registry:ui' }],
  props: [
    { name: 'before', type: 'string', description: 'URL of the before image.' },
    { name: 'after', type: 'string', description: 'URL of the after image.' },
    { name: 'alt', type: 'string', default: "''", description: 'Alt text for the image pair.' },
    { name: 'beforeLabel', type: 'string', description: 'Label over the before image.' },
    { name: 'afterLabel', type: 'string', description: 'Label over the after image.' },
    { name: 'defaultValue', type: 'number', default: '0.5', description: 'Starting split position, 0–1.' },
    { name: 'radius', type: 'number', default: '0', description: 'Corner radius in px.' },
    { name: 'orientation', type: "'horizontal' | 'vertical'", default: "'horizontal'", description: 'Direction of the split.' },
  ],
  controls: [
    { type: 'select', prop: 'orientation', label: 'Orientation', options: ['horizontal', 'vertical'], default: 'horizontal' },
    { type: 'range', prop: 'defaultValue', label: 'Start position', min: 0, max: 1, step: 0.05, default: 0.5 },
    { type: 'range', prop: 'radius', label: 'Radius (px)', min: 0, max: 24, step: 2, default: 0 },
    { type: 'boolean', prop: 'beforeLabel', label: 'Show labels', default: true, demoOnly: true },
  ],
  playable: true,
  usage: `import { CompareSlider } from '@/components/ui/compare-slider'

export function Example() {
  return (
    <CompareSlider
      before="/images/landscapes/stormy-fields.webp"
      after="/images/landscapes/rolling-meadows.webp"
      beforeLabel="Original"
      afterLabel="Edited"
      radius={12}
      className="aspect-video w-full max-w-2xl"
    />
  )
}`,
  related: ['lightbox-gallery', 'image-accordion', 'zoom-lens'],
}
