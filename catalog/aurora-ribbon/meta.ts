import type { ComponentMeta } from '../types'

export const auroraRibbon: ComponentMeta = {
  name: 'aurora-ribbon',
  title: 'Aurora Ribbon',
  description: 'A curtain of aurora whose sharp, bright lower edge rolls like a slow wave, the light rising above it in fine vertical rays. It burns brightest where the edge runs steeply, and the pointer draws the edge towards it. One WebGL shader.',
  category: 'backgrounds',
  addedIn: '0.3.0',
  tags: ['northern lights', 'aurora borealis', 'glowing wave', 'night sky', 'dark hero background', 'curtain of light'],
  about: {
    use: 'Calm but vivid, for dark landing pages in travel, outdoor, climate, sleep or analytics products, with the headline placed in the empty sky above or the dark below. On a light theme it looks like a heavy block. Molten Flow is the hotter, fuller choice; Mesh Gradient suits pale layouts.',
    how: 'The shader traces a rolling lower edge from a few travelling waves and fades fine vertical rays upwards from it, brightest on steep stretches. The pointer draws the edge towards itself. It runs on WebGL at up to 1.5 pixel ratio and rests off screen. Otherwise a still radial band shows, and reduced motion freezes one frame.',
  },
  fill: true,
  dependencies: [],
  registryDependencies: ['utils', 'use-motion-safe', 'use-on-screen', 'use-shader-canvas', 'shader'],
  files: [{ path: 'registry/ui/aurora-ribbon.tsx', type: 'registry:ui' }],
  props: [
    { name: 'children', type: 'ReactNode', description: 'Content above the aurora.' },
    { name: 'color', type: 'string', default: "'#2fcf9a'", description: 'Colour of the aurora, as a hex value.' },
    { name: 'highlightColor', type: 'string', default: "'#e4fff4'", description: 'Colour of the brightest light along the edge.' },
    { name: 'backgroundColor', type: 'string', default: "'#010403'", description: 'Colour of the night behind it.' },
    { name: 'amplitude', type: 'number', default: '0.28', description: 'How tall the waves along the edge are.' },
    { name: 'frequency', type: 'number', default: '1', description: 'How many waves fit across the frame.' },
    { name: 'height', type: 'number', default: '1', description: 'How far the light rises above the edge.' },
    { name: 'rays', type: 'number', default: '0.7', description: 'How strong the fine vertical rays are, from 0 to 1.' },
    { name: 'softness', type: 'number', default: '0.3', description: 'How soft the lower edge is, from 0 (a sharp line) to 1 (a hazy glow).' },
    { name: 'layers', type: 'number', default: '1', description: 'How many curtains hang one behind another, from 1 to 3.' },
    { name: 'brightness', type: 'number', default: '1', description: 'How bright the aurora is.' },
    { name: 'speed', type: 'number', default: '1', description: 'How fast it moves. 0 holds it still.' },
    { name: 'grain', type: 'number', default: '0.4', description: 'Film grain over the picture, from 0 to 1.' },
    { name: 'interactive', type: 'boolean', default: 'true', description: 'The edge bends towards the pointer.' },
  ],
  controls: [
    { type: 'color', prop: 'color', label: 'Aurora', default: '#2fcf9a' },
    { type: 'color', prop: 'highlightColor', label: 'Highlight', default: '#e4fff4' },
    { type: 'color', prop: 'backgroundColor', label: 'Background', default: '#010403' },
    { type: 'range', prop: 'amplitude', label: 'Wave height', min: 0, max: 0.45, step: 0.01, default: 0.28 },
    { type: 'range', prop: 'frequency', label: 'Waves', min: 0.3, max: 3, step: 0.05, default: 1 },
    { type: 'range', prop: 'height', label: 'Curtain height', min: 0.2, max: 2.5, step: 0.05, default: 1 },
    { type: 'range', prop: 'rays', label: 'Rays', min: 0, max: 1, step: 0.05, default: 0.7 },
    { type: 'range', prop: 'softness', label: 'Softness', min: 0, max: 1, step: 0.05, default: 0.3 },
    { type: 'range', prop: 'layers', label: 'Layers', min: 1, max: 3, step: 1, default: 1 },
    { type: 'range', prop: 'brightness', label: 'Brightness', min: 0.2, max: 2.5, step: 0.05, default: 1 },
    { type: 'range', prop: 'speed', label: 'Speed', min: 0, max: 3, step: 0.1, default: 1 },
    { type: 'range', prop: 'grain', label: 'Grain', min: 0, max: 1, step: 0.05, default: 0.4 },
    { type: 'boolean', prop: 'interactive', label: 'Reacts to pointer', default: true },
  ],
  presets: [
    { name: 'Jade', values: {} },
    { name: 'Violet', values: { color: '#9b5cff', highlightColor: '#f3e9ff', backgroundColor: '#03010a' } },
    { name: 'Solar', values: { color: '#ff7a2f', highlightColor: '#fff1dc', backgroundColor: '#060201' } },
    { name: 'Northern sky', values: { layers: 3, height: 1.6, amplitude: 0.14 } },
    { name: 'Still', values: { speed: 0 } },
  ],
  snippet: { children: '<h1>Aurora Ribbon</h1>' },
  usage: `import { AuroraRibbon } from '@/components/ui/aurora-ribbon'

export function Example() {
  return (
    <AuroraRibbon className="grid min-h-screen place-items-center">
      <h1 className="text-5xl font-bold text-white">Aurora Ribbon</h1>
    </AuroraRibbon>
  )
}`,
  related: ['neon-panes', 'light-fall', 'eclipse'],
}
