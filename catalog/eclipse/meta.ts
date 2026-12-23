import type { ComponentMeta } from '../types'

export const eclipse: ComponentMeta = {
  name: 'eclipse',
  title: 'Eclipse',
  description: 'A dark disc with a corona of fine streamers, a thin hot rim and one point where it burns brightest. That point turns to face the pointer. One WebGL shader.',
  category: 'backgrounds',
  addedIn: '0.3.0',
  tags: ['corona', 'solar eclipse', 'glowing ring', 'space background', 'dark orb', 'sun rays'],
  about: {
    use: 'One strong central shape for an announcement page, an astronomy or science event, a keynote teaser or a focused empty dashboard in dark mode. Centre your headline on the dark disc and it reads cleanly. Off-centre layouts and long scrolling pages suit a directional backdrop such as Light Fall or Aurora Ribbon better.',
    how: 'A fragment shader draws the disc, a hot rim and fine radial streamers sized to the shorter side, so it always fits. The brightest point creeps round by itself and turns towards a mouse or finger. Capped at 1.5 pixel ratio and idle off screen. Fallback without WebGL is a CSS ring; reduced motion keeps it still.',
  },
  fill: true,
  dependencies: [],
  registryDependencies: ['utils', 'use-motion-safe', 'use-on-screen', 'use-shader-canvas', 'shader'],
  files: [{ path: 'registry/ui/eclipse.tsx', type: 'registry:ui' }],
  props: [
    { name: 'children', type: 'ReactNode', description: 'Content above the eclipse.' },
    { name: 'glowColor', type: 'string', default: "'#5b7cff'", description: 'Colour of the corona, as a hex value.' },
    { name: 'rimColor', type: 'string', default: "'#fff3e3'", description: 'Colour of the rim and its brightest point.' },
    { name: 'backgroundColor', type: 'string', default: "'#030306'", description: 'Colour of the sky and the disc.' },
    { name: 'size', type: 'number', default: '1', description: 'Size of the disc. 1 fills about two fifths of the shorter side.' },
    { name: 'rays', type: 'number', default: '0.8', description: 'How streaky the corona is, from 0 (smooth) to 1.' },
    { name: 'speed', type: 'number', default: '1', description: 'How fast the streamers drift, and the bright point turns when nothing points. 0 holds it still.' },
    { name: 'grain', type: 'number', default: '0.5', description: 'Film grain over the picture, from 0 to 1.' },
    { name: 'interactive', type: 'boolean', default: 'true', description: 'The brightest point on the rim turns to face the pointer.' },
  ],
  controls: [
    { type: 'color', prop: 'glowColor', label: 'Corona', default: '#5b7cff' },
    { type: 'color', prop: 'rimColor', label: 'Rim', default: '#fff3e3' },
    { type: 'color', prop: 'backgroundColor', label: 'Background', default: '#030306' },
    { type: 'range', prop: 'size', label: 'Size', min: 0.4, max: 2, step: 0.05, default: 1 },
    { type: 'range', prop: 'rays', label: 'Rays', min: 0, max: 1, step: 0.05, default: 0.8 },
    { type: 'range', prop: 'speed', label: 'Speed', min: 0, max: 3, step: 0.1, default: 1 },
    { type: 'range', prop: 'grain', label: 'Grain', min: 0, max: 1, step: 0.05, default: 0.5 },
    { type: 'boolean', prop: 'interactive', label: 'Reacts to pointer', default: true },
  ],
  presets: [
    { name: 'Cobalt', values: {} },
    { name: 'Solar', values: { glowColor: '#ff6a2b', rimColor: '#fff1d6', backgroundColor: '#070302' } },
    { name: 'Pearl', values: { glowColor: '#c9c3ff', rimColor: '#ffffff', backgroundColor: '#07070b', rays: 0.4 } },
    { name: 'Still', values: { speed: 0 } },
  ],
  snippet: { children: '<h1>Eclipse</h1>' },
  usage: `import { Eclipse } from '@/components/ui/eclipse'

export function Example() {
  return (
    <Eclipse className="grid min-h-[28rem] place-items-center">
      <h1 className="text-5xl font-semibold text-white">Eclipse</h1>
    </Eclipse>
  )
}`,
  related: ['particle-rays', 'string-planet'],
}
