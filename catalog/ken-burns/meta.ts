import type { ComponentMeta } from '../types'

export const kenBurns: ComponentMeta = {
  name: 'ken-burns',
  title: 'Ken Burns',
  category: 'media',
  description: 'A slow pan-and-zoom slideshow with crossfades, navigation dots, and a pause button.',
  addedIn: '0.4.0',
  tags: ['slideshow', 'pan zoom', 'crossfade', 'hero banner', 'photo slideshow', 'parallax slide'],
  about: {
    use: 'Hero sections, travel sites, and editorial covers with a small set of three to six strong images. The slow pan gives photographs life without distracting from text laid over them. Keep captions short, as the motion makes long text hard to read. If you need arrows or more than six slides, prefer a standard carousel instead.',
    how: 'Each slide is a CSS keyframe animation (four directions chosen round-robin) that runs for interval + fade duration, so the pan finishes just as the next slide begins. Crossfading is handled by absolute positioning and CSS opacity transition. The slideshow pauses when the element is off screen and when the user asks for reduced motion. Navigation dots call goTo, which sets state to change which slide is active.',
  },
  dependencies: [],
  registryDependencies: ['utils', 'use-motion-safe', 'use-on-screen'],
  files: [{ path: 'registry/ui/ken-burns.tsx', type: 'registry:ui' }],
  props: [
    { name: 'slides', type: 'KenBurnsSlide[]', description: 'Images for the slideshow. Two or more.' },
    { name: 'interval', type: 'number', default: '5000', description: 'Time each slide stays in ms.' },
    { name: 'fadeDuration', type: 'number', default: '1000', description: 'Crossfade duration in ms.' },
    { name: 'dots', type: 'boolean', default: 'true', description: 'Show navigation dots.' },
    { name: 'pauseButton', type: 'boolean', default: 'true', description: 'Show the pause/resume button.' },
  ],
  controls: [
    { type: 'range', prop: 'interval', label: 'Slide time (ms)', min: 2000, max: 10000, step: 500, default: 5000 },
    { type: 'range', prop: 'fadeDuration', label: 'Crossfade (ms)', min: 300, max: 2000, step: 100, default: 1000 },
    { type: 'boolean', prop: 'dots', label: 'Dots', default: true },
    { type: 'boolean', prop: 'pauseButton', label: 'Pause button', default: true },
  ],
  snippet: {
    children: `slides={[
    { src: '/images/mountains/alpine-dusk.webp', alt: 'Alpine dusk' },
    { src: '/images/mountains/snow-summit.webp', alt: 'Snow summit' },
    { src: '/images/landscapes/heather-mist.webp', alt: 'Heather mist' },
  ]}`,
  },
  usage: `import { KenBurns } from '@/components/ui/ken-burns'

export function Example() {
  return (
    <KenBurns
      className="aspect-video w-full max-w-3xl rounded-2xl"
      slides={[
        { src: '/images/mountains/alpine-dusk.webp', alt: 'Alpine dusk' },
        { src: '/images/mountains/snow-summit.webp', alt: 'Snow summit' },
        { src: '/images/landscapes/heather-mist.webp', alt: 'Heather and mist' },
      ]}
    />
  )
}`,
  related: ['image-accordion', 'lightbox-gallery', 'compare-slider'],
}
