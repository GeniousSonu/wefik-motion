import type { ComponentMeta } from '../types'

export const maskReveal: ComponentMeta = {
  name: 'mask-reveal',
  title: 'Mask Reveal',
  category: 'media',
  description: 'An image revealed through a shape, circle, diamond, blinds, wipe, or iris, triggered by entering the viewport.',
  addedIn: '0.4.0',
  tags: ['clip path reveal', 'shape reveal', 'scroll reveal image', 'entrance animation', 'wipe in', 'iris open'],
  about: {
    use: 'Editorial headers, section openers, and feature image reveals on marketing pages. Each shape has a different character: circle feels intimate, diamond is geometric and bold, wipe is classic editorial, iris suits a cinematic feel, and blinds is retro. Use sparingly, one reveal per page section is enough. Pair with a text animation for a cohesive entrance.',
    how: 'The reveal is a CSS clip-path transition. The shape defines the starting and ending clip-path polygons or shapes; a CSS transition eases between them. The trigger is an IntersectionObserver through useOnScreen. Under reduced motion the image is shown immediately without transition. All five shapes use clip-path only, so they run on the GPU with no layout cost.',
  },
  dependencies: [],
  registryDependencies: ['utils', 'use-motion-safe', 'use-on-screen'],
  files: [{ path: 'registry/ui/mask-reveal.tsx', type: 'registry:ui' }],
  props: [
    { name: 'src', type: 'string', description: 'URL of the image.' },
    { name: 'alt', type: 'string', default: "''", description: 'Alt text.' },
    { name: 'shape', type: "'circle' | 'diamond' | 'blinds' | 'wipe' | 'iris'", default: "'circle'", description: 'Shape of the reveal mask.' },
    { name: 'duration', type: 'number', default: '900', description: 'Duration of the reveal in ms.' },
    { name: 'revealed', type: 'boolean', description: 'Controlled revealed state. Omit to trigger on entering the viewport.' },
  ],
  controls: [
    { type: 'select', prop: 'shape', label: 'Shape', options: ['circle', 'diamond', 'wipe', 'iris', 'blinds'], default: 'circle' },
    { type: 'range', prop: 'duration', label: 'Duration (ms)', min: 300, max: 2000, step: 100, default: 900 },
  ],
  playable: true,
  usage: `import { MaskReveal } from '@/components/ui/mask-reveal'

export function Example() {
  return (
    <MaskReveal
      src="/images/landscapes/heather-mist.webp"
      alt="Heather and mist"
      shape="circle"
      duration={900}
      className="w-full max-w-md rounded-2xl"
      style={{ height: 320 }}
    />
  )
}`,
  related: ['pixel-image', 'duotone-image', 'liquid-image'],
}
