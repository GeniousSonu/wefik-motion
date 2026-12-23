import type { ComponentMeta } from '../types'

export const liquidImage: ComponentMeta = {
  name: 'liquid-image',
  title: 'Liquid Image',
  category: 'media',
  description: 'An image that ripples like liquid on hover, using an SVG displacement filter with a smooth lerp animation.',
  addedIn: '0.4.0',
  tags: ['ripple', 'displacement', 'svg filter', 'hover effect', 'distortion', 'liquid'],
  about: {
    use: 'A subtle visual treat on a portfolio hero, an editorial photo, or a product hero. The ripple is subdued enough to feel tactile rather than distracting. It works best on images with mid-to-high detail, flat colour areas show the displacement clearly, which may not be what you want. Avoid on images where precise detail matters, such as charts or diagrams.',
    how: 'An SVG feTurbulence generates Perlin noise, and an feDisplacementMap feeds that noise into the image pixels. On pointermove the turbulence baseFrequency and displacement scale are updated through requestAnimationFrame with a simple lerp so the effect follows the pointer smoothly. All writes are direct SVG attribute mutations, no React state per frame. The filter is defined once per instance with a unique id. On touch it follows a finger drawn sideways, and swiping up or down scrolls the page as always.',
  },
  dependencies: [],
  registryDependencies: ['utils'],
  files: [{ path: 'registry/ui/liquid-image.tsx', type: 'registry:ui' }],
  props: [
    { name: 'src', type: 'string', description: 'URL of the image.' },
    { name: 'alt', type: 'string', default: "''", description: 'Alt text.' },
    { name: 'strength', type: 'number', default: '20', description: 'Maximum displacement in pixels.' },
    { name: 'frequency', type: 'number', default: '0.015', description: 'Turbulence baseFrequency. Smaller = wider ripples.' },
  ],
  controls: [
    { type: 'range', prop: 'strength', label: 'Strength (px)', min: 5, max: 60, step: 5, default: 20 },
    { type: 'range', prop: 'frequency', label: 'Ripple frequency', min: 0.005, max: 0.05, step: 0.005, default: 0.015 },
  ],
  playable: true,
  usage: `import { LiquidImage } from '@/components/ui/liquid-image'

export function Example() {
  return (
    <LiquidImage
      src="/images/landscapes/rolling-meadows.webp"
      alt="Rolling meadows"
      strength={25}
      className="w-full max-w-md rounded-2xl"
      style={{ height: 320 }}
    />
  )
}`,
  related: ['duotone-image', 'mask-reveal', 'pixel-image'],
}
