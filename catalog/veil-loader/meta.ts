import type { ComponentMeta } from '../types'

export const veilLoader: ComponentMeta = {
  name: 'veil-loader',
  title: 'Veil Loader',
  description: 'A card that waits for an image. Soft bands of light wash across it with film grain and a honeycomb of dots that split into colour; when the image arrives, a bright front sweeps over and leaves it behind. One WebGL shader.',
  category: 'loaders',
  addedIn: '0.3.0',
  tags: ['image placeholder', 'ai image generation', 'reveal effect', 'webgl', 'film grain', 'skeleton card'],
  about: {
    use: 'Built for the gap between asking for a picture and receiving it: an AI image generator, a print preview rendering on a server, a high-resolution photo opening. Leave src empty while waiting and set it when the file is ready. For many small thumbnails use a plain skeleton, since every instance holds a WebGL context.',
    how: 'One fragment shader draws drifting bands of light, grain and a honeycomb of split-colour dots; once the image decodes, it is uploaded as a texture and uncovered by a front shaped by its brightness. The image must allow CORS. Rendering stops off screen, in hidden tabs and when revealed. Without WebGL or with reduced motion the picture simply appears.',
  },
  dependencies: [],
  registryDependencies: ['utils', 'use-motion-safe', 'use-on-screen', 'use-shader-canvas', 'shader'],
  files: [{ path: 'registry/ui/veil-loader.tsx', type: 'registry:ui' }],
  props: [
    { name: 'src', type: 'string', description: 'The image to reveal. While it is missing, or still loading, the card waits.' },
    { name: 'alt', type: 'string', default: "''", description: 'Describes the image once it is shown.' },
    { name: 'label', type: 'string', default: "'Generating image'", description: 'What a screen reader says while the card waits.' },
    { name: 'theme', type: "'dark' | 'light'", default: "'dark'", description: 'A dark card with white dots, or a light one with grey dots.' },
    { name: 'dotColor', type: 'string', description: 'Colour of the dots, as a hex value. Set by the theme when left out.' },
    { name: 'speed', type: 'number', default: '1', description: 'How fast the light moves. 0 holds it still.' },
    { name: 'grain', type: 'number', default: '0.5', description: 'Film grain in the light, from 0 to 1.' },
    { name: 'spacing', type: 'number', default: '7', description: 'Distance between the dots, in pixels.' },
    { name: 'split', type: 'number', default: '1.5', description: 'How far apart red and blue sit at the edge of a dot, in pixels.' },
    { name: 'revealDuration', type: 'number', default: '1.8', description: 'How long the reveal takes, in seconds.' },
    { name: 'onRevealed', type: '() => void', description: 'Called when the image has been fully revealed.' },
  ],
  controls: [
    { type: 'select', prop: 'theme', label: 'Theme', options: ['dark', 'light'], default: 'dark' },
    { type: 'range', prop: 'speed', label: 'Speed', min: 0, max: 3, step: 0.1, default: 1 },
    { type: 'range', prop: 'grain', label: 'Grain', min: 0, max: 1, step: 0.05, default: 0.5 },
    { type: 'range', prop: 'spacing', label: 'Dot spacing', min: 4, max: 16, step: 0.5, default: 7 },
    { type: 'range', prop: 'split', label: 'Colour split', min: 0, max: 4, step: 0.1, default: 1.5 },
    { type: 'range', prop: 'revealDuration', label: 'Reveal (s)', min: 0.6, max: 4, step: 0.1, default: 1.8 },
  ],
  usage: `import { VeilLoader } from '@/components/ui/veil-loader'

export function Example({ url }: { url?: string }) {
  // Waits while url is undefined, then sweeps the image in once it has loaded.
  return <VeilLoader src={url} alt="A generated picture" />
}`,
  related: ['shimmer-loader', 'focus-pull-loader', 'image-dissolve'],
}
