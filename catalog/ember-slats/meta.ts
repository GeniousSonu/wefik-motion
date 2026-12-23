import type { ComponentMeta } from '../types'

export const emberSlats: ComponentMeta = {
  name: 'ember-slats',
  title: 'Ember Slats',
  description: 'Slanted slats with colour drifting along them, their ends curling into grain and a cool fringe. It follows the pointer. One WebGL shader.',
  category: 'backgrounds',
  addedIn: '0.3.0',
  tags: ['slanted stripes', 'webgl background', 'grainy gradient', 'louvres', 'dark hero', 'colour drift'],
  about: {
    use: 'A moody, graphic backdrop for a brand studio, a watch or car launch, or a pricing hero on a dark site. The diagonal rhythm is strong, so it works best behind a short centred headline. Neon Panes offers a similar striped mood with diamond glows, and Eclipse a calmer single form.',
    how: 'One fragment shader, capped at 1.5 device pixels per CSS pixel, draws angled slats whose colour drifts and breaks into grain at the ends. Slats lean towards a mouse or finger. Animation stops off screen and in hidden tabs. Without WebGL you get still CSS slats in your colours; reduced motion draws one frame and ignores the pointer.',
  },
  fill: true,
  dependencies: [],
  registryDependencies: ['utils', 'use-motion-safe', 'use-on-screen', 'use-shader-canvas', 'shader'],
  files: [{ path: 'registry/ui/ember-slats.tsx', type: 'registry:ui' }],
  props: [
    { name: 'children', type: 'ReactNode', description: 'Content above the slats.' },
    { name: 'color', type: 'string', default: "'#e2132e'", description: 'Main colour of the slats, as a hex value.' },
    { name: 'glowColor', type: 'string', default: "'#d65a70'", description: 'Colour they warm to towards the foot.' },
    { name: 'fringeColor', type: 'string', default: "'#175074'", description: 'Cool colour in the soft ends and along the edges.' },
    { name: 'backgroundColor', type: 'string', default: "'#07080a'", description: 'Colour behind the slats.' },
    { name: 'speed', type: 'number', default: '1', description: 'How fast the colour drifts along the slats. 0 holds it still.' },
    { name: 'grain', type: 'number', default: '0.7', description: 'How grainy the soft ends are, from 0 to 1.' },
    { name: 'interactive', type: 'boolean', default: 'true', description: 'The slats lean towards the pointer and their colour follows it.' },
  ],
  controls: [
    { type: 'color', prop: 'color', label: 'Colour', default: '#e2132e' },
    { type: 'color', prop: 'glowColor', label: 'Glow', default: '#d65a70' },
    { type: 'color', prop: 'fringeColor', label: 'Fringe', default: '#175074' },
    { type: 'color', prop: 'backgroundColor', label: 'Background', default: '#07080a' },
    { type: 'range', prop: 'speed', label: 'Speed', min: 0, max: 3, step: 0.1, default: 1 },
    { type: 'range', prop: 'grain', label: 'Grain', min: 0, max: 1, step: 0.05, default: 0.7 },
    { type: 'boolean', prop: 'interactive', label: 'Reacts to pointer', default: true },
  ],
  presets: [
    { name: 'Ember', values: {} },
    { name: 'Cobalt', values: { color: '#1d4ed8', glowColor: '#60a5fa', fringeColor: '#3b0764' } },
    { name: 'Jade', values: { color: '#059669', glowColor: '#6ee7b7', fringeColor: '#1e3a8a' } },
    { name: 'Still', values: { speed: 0 } },
  ],
  snippet: { children: '<h1>Ember slats</h1>' },
  usage: `import { EmberSlats } from '@/components/ui/ember-slats'

export function Example() {
  return (
    <EmberSlats className="grid min-h-[28rem] place-items-center">
      <h1 className="text-5xl font-semibold text-white">Ember slats</h1>
    </EmberSlats>
  )
}`,
  related: ['light-lines', 'molten-flow'],
}
