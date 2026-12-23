import type { ComponentMeta } from '../types'

export const retroFloor: ComponentMeta = {
  name: 'retro-floor',
  title: 'Retro Floor',
  description: 'A perspective grid floor to a horizon with a glowing sun or city silhouette. Synthwave aesthetic, pure CSS and SVG.',
  category: 'backgrounds',
  addedIn: '0.4.0',
  fill: true,
  tags: ['retro', 'synthwave', 'grid', 'perspective', 'neon', '80s', 'background'],
  about: {
    use: 'Ideal for music apps, gaming, retro-themed products, and any creative project that leans into nostalgia. The moving grid gives it life without being distracting. Skip it in serious enterprise or medical contexts where the aesthetic clashes with the brand.',
    how: 'The sky is a simple linear gradient. The floor uses CSS perspective and a scrolling horizontal grid pattern. Vertical lines are thin SVG lines that converge toward the centre vanishing point. The sun is a radial gradient `<span>` with a soft pulse animation. The city silhouette is a hand-drawn SVG `<path>`. No canvas, no JavaScript per frame.',
  },
  dependencies: [],
  registryDependencies: ['utils'],
  files: [{ path: 'registry/ui/retro-floor.tsx', type: 'registry:ui' }],
  props: [
    { name: 'children', type: 'ReactNode', description: 'Content above the scene.' },
    { name: 'lineColor', type: 'string', default: "'#ff00aa'", description: 'Grid line colour.' },
    { name: 'skyTop', type: 'string', default: "'#0d0221'", description: 'Sky gradient start (top).' },
    { name: 'skyBottom', type: 'string', default: "'#1a0038'", description: 'Sky gradient end (horizon).' },
    { name: 'variant', type: "'sun' | 'skyline'", default: "'sun'", description: 'Sun or city skyline.' },
    { name: 'accentColor', type: 'string', default: "'#ff006e'", description: 'Sun or accent colour.' },
    { name: 'speed', type: 'number', default: '1', description: 'Animation speed  -  1 is normal, 0 freezes.' },
    { name: 'rows', type: 'number', default: '10', description: 'Number of horizontal grid lines.' },
    { name: 'cols', type: 'number', default: '12', description: 'Number of vertical grid lines.' },
  ],
  controls: [
    { type: 'select', prop: 'variant', label: 'Variant', options: ['sun', 'skyline'], default: 'sun' },
    { type: 'color', prop: 'lineColor', label: 'Grid colour', default: '#ff00aa' },
    { type: 'color', prop: 'accentColor', label: 'Accent colour', default: '#ff006e' },
    { type: 'color', prop: 'skyTop', label: 'Sky top', default: '#0d0221' },
    { type: 'color', prop: 'skyBottom', label: 'Sky bottom', default: '#1a0038' },
    { type: 'range', prop: 'speed', label: 'Speed', min: 0, max: 3, step: 0.1, default: 1 },
    { type: 'range', prop: 'rows', label: 'Grid rows', min: 4, max: 20, step: 1, default: 10 },
    { type: 'range', prop: 'cols', label: 'Grid cols', min: 4, max: 24, step: 1, default: 12 },
  ],
  presets: [
    { name: 'Synthwave', values: {} },
    { name: 'City at night', values: { variant: 'skyline', lineColor: '#00ffcc', accentColor: '#00e5ff', skyTop: '#000814', skyBottom: '#001233' } },
    { name: 'Crimson', values: { lineColor: '#ff4500', accentColor: '#ff6b00', skyTop: '#1a0000', skyBottom: '#3d0000' } },
    { name: 'Teal dreams', values: { lineColor: '#00e5ff', accentColor: '#00b4d8', skyTop: '#001219', skyBottom: '#003249' } },
  ],
  snippet: { children: '<h2>Your headline</h2>' },
  usage: `import { RetroFloor } from '@/components/ui/retro-floor'

export function Example() {
  return (
    <RetroFloor className="grid min-h-80 place-items-center" variant="sun">
      <h2 className="text-3xl font-bold text-white">Step into the grid</h2>
    </RetroFloor>
  )
}`,
  related: ['star-field', 'soft-gradient', 'conic-beam'],
}
