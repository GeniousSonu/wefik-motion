import type { ComponentMeta } from '../types'

export const duotoneImage: ComponentMeta = {
  name: 'duotone-image',
  title: 'Duotone Image',
  category: 'media',
  description: 'A two-colour tint applied with an SVG filter that clears to full colour on hover; both colours are adjustable.',
  addedIn: '0.4.0',
  tags: ['duotone', 'colour tint', 'svg filter', 'two tone', 'photo effect', 'brand colour'],
  about: {
    use: 'Use for brand-consistent image presentation in a portfolio, editorial layout, or marketing section. The hover-to-colour reveals the photograph naturally without any JavaScript. Pick a shadow colour close to your page background and a highlight colour from your brand palette for the most coherent look.',
    how: 'An inline SVG defines a named filter: feColorMatrix desaturates the image, then a second feColorMatrix applies a linear slope from shadow to highlight colour. This runs entirely on the GPU with no canvas and no JavaScript per frame. The transition back to full colour on hover uses CSS filter: none with a duration, which only animates in Chromium, Safari cuts straight to colour.',
  },
  dependencies: [],
  registryDependencies: ['utils'],
  files: [{ path: 'registry/ui/duotone-image.tsx', type: 'registry:ui' }],
  props: [
    { name: 'src', type: 'string', description: 'URL of the image.' },
    { name: 'alt', type: 'string', default: "''", description: 'Alt text.' },
    { name: 'shadowColor', type: 'string', default: "'#1a1a2e'", description: 'Hex colour for the dark tones.' },
    { name: 'highlightColor', type: 'string', default: "'#e8c547'", description: 'Hex colour for the light tones.' },
    { name: 'clear', type: 'boolean', default: 'false', description: 'Show the full-colour image.' },
    { name: 'duration', type: 'number', default: '500', description: 'Transition duration in ms.' },
  ],
  controls: [
    { type: 'color', prop: 'shadowColor', label: 'Shadow colour', default: '#1a1a2e' },
    { type: 'color', prop: 'highlightColor', label: 'Highlight colour', default: '#e8c547' },
    { type: 'boolean', prop: 'clear', label: 'Full colour', default: false },
    { type: 'range', prop: 'duration', label: 'Duration (ms)', min: 100, max: 1500, step: 50, default: 500 },
  ],
  playable: true,
  usage: `import { DuotoneImage } from '@/components/ui/duotone-image'

export function Example() {
  return (
    <DuotoneImage
      src="/images/landscapes/heather-mist.webp"
      alt="Heather and mist"
      shadowColor="#0f172a"
      highlightColor="#f59e0b"
      className="w-full max-w-md rounded-2xl"
      style={{ height: 320 }}
    />
  )
}`,
  related: ['pixel-image', 'liquid-image', 'mask-reveal'],
}
