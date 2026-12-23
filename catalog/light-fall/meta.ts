import type { ComponentMeta } from '../types'

export const lightFall: ComponentMeta = {
  name: 'light-fall',
  title: 'Light Fall',
  description: 'A broad fall of fine light strands pours down from the top onto a dark floor, breaking into mist at its foot, and glowing veins flow out across the floor like molten rock. The pointer parts the strands and warms the lava. One WebGL shader.',
  category: 'backgrounds',
  addedIn: '0.3.0',
  tags: ['light waterfall', 'lava floor', 'light strands', 'cinematic hero', 'pouring light', 'magma'],
  about: {
    use: 'The most theatrical of the dark backdrops, made for a launch page\'s first screen: a new AI model, a game reveal, a festival line-up. Its pour-in plays when first seen. It is demanding and visually dense, so one per page is plenty; Ember Slats or Eclipse are lighter on the eye behind forms.',
    how: 'A single shader layers falling strands, mist, noise veins on a perspective floor and faint stars; the pointer parts the strands and warms the lava. It is one of the heavier fragment shaders here, capped at 1.5 pixel ratio and paused off screen. Without WebGL there is a still CSS version; reduced motion skips the pour.',
  },
  fill: true,
  dependencies: [],
  registryDependencies: ['utils', 'use-motion-safe', 'use-on-screen', 'use-shader-canvas', 'shader'],
  files: [{ path: 'registry/ui/light-fall.tsx', type: 'registry:ui' }],
  props: [
    { name: 'children', type: 'ReactNode', description: 'Content above the scene.' },
    { name: 'color', type: 'string', default: "'#8a3dff'", description: 'Colour of the light and the glowing veins, as a hex value.' },
    { name: 'hotColor', type: 'string', default: "'#f4ecff'", description: 'Colour of the hottest light, in the heart of the column and where it lands.' },
    { name: 'backgroundColor', type: 'string', default: "'#040208'", description: 'Colour of the sky and the cold floor.' },
    { name: 'intensity', type: 'number', default: '1', description: 'How bright the column is.' },
    { name: 'flow', type: 'number', default: '1', description: 'How fast the veins flow out across the floor. 0 holds them still.' },
    { name: 'scale', type: 'number', default: '1', description: 'How big the veins are. Larger numbers make finer, busier veins.' },
    { name: 'speed', type: 'number', default: '1', description: 'How fast everything moves. 0 holds the picture still.' },
    { name: 'grain', type: 'number', default: '0.4', description: 'Film grain over the picture, from 0 to 1.' },
    { name: 'interactive', type: 'boolean', default: 'true', description: 'Moving the pointer through the light parts its strands; moving it over the floor warms the lava and sends out ripples.' },
    { name: 'pourIn', type: 'boolean', default: 'true', description: 'The light pours in from the top when the scene first comes into view. Off shows it already flowing.' },
    { name: 'pourDuration', type: 'number', default: '1.4', description: 'Seconds the light takes to fall from the top to the floor.' },
  ],
  controls: [
    { type: 'color', prop: 'color', label: 'Light', default: '#8a3dff' },
    { type: 'color', prop: 'hotColor', label: 'Hot light', default: '#f4ecff' },
    { type: 'color', prop: 'backgroundColor', label: 'Background', default: '#040208' },
    { type: 'range', prop: 'intensity', label: 'Intensity', min: 0.2, max: 2, step: 0.05, default: 1 },
    { type: 'range', prop: 'flow', label: 'Flow', min: 0, max: 3, step: 0.1, default: 1 },
    { type: 'range', prop: 'scale', label: 'Vein size', min: 0.4, max: 2.5, step: 0.05, default: 1 },
    { type: 'range', prop: 'speed', label: 'Speed', min: 0, max: 3, step: 0.1, default: 1 },
    { type: 'range', prop: 'grain', label: 'Grain', min: 0, max: 1, step: 0.05, default: 0.4 },
    { type: 'range', prop: 'pourDuration', label: 'Pour time (s)', min: 0.4, max: 4, step: 0.1, default: 1.4 },
    { type: 'boolean', prop: 'interactive', label: 'Reacts to pointer', default: true },
  ],
  presets: [
    { name: 'Violet', values: {} },
    { name: 'Magma', values: { color: '#ff5a1f', hotColor: '#fff1d6', backgroundColor: '#080302' } },
    { name: 'Glacier', values: { color: '#3fb8ff', hotColor: '#eefaff', backgroundColor: '#02060c' } },
    { name: 'Still', values: { speed: 0 } },
  ],
  snippet: { children: '<h1>Light Fall</h1>' },
  usage: `import { LightFall } from '@/components/ui/light-fall'

export function Example() {
  return (
    <LightFall className="grid min-h-screen place-items-center">
      <h1 className="text-5xl font-bold text-white">Light Fall</h1>
    </LightFall>
  )
}`,
  related: ['caustics', 'eclipse', 'ember-slats'],
}
