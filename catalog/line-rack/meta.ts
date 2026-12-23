import type { ComponentMeta } from '../types'

export const lineRack: ComponentMeta = {
  name: 'line-rack',
  title: 'Line Rack',
  description: 'An isometric line drawing of a tray of component tiles. The tile under the pointer lifts out and its neighbours lean away in turn.',
  category: 'line-animation',
  addedIn: '0.3.0',
  tags: ['isometric illustration', 'svg animation', 'feature graphic', 'line art', 'component library', 'hero illustration'],
  about: {
    use: 'Drawn for pages that talk about parts you pick from: a component library\'s home page, a plugin directory, an integrations section. It sits beside copy as a quiet, explorable picture and carries no data of its own. If the story is about layers of one screen and not separate pieces, Line Layers tells it better.',
    how: 'Six tiles are SVG paths recalculated in a requestAnimationFrame loop, easing with a stagger outwards from the pointed one, so nothing runs once they arrive. Left alone, it steps through a short tour while on screen. Pointer, finger or arrow keys choose a tile. Reduced motion ends the tour and moves tiles instantly. No library or canvas.',
  },
  playable: true,
  fill: true,
  dependencies: [],
  registryDependencies: ['utils', 'use-motion-safe', 'use-on-screen'],
  files: [{ path: 'registry/ui/line-rack.tsx', type: 'registry:ui' }],
  props: [
    { name: 'accent', type: 'string', description: 'Colour of the chosen tile, as a hex value. The line colour when left out.' },
    { name: 'color', type: 'string', description: 'Colour of the lines, as a hex value. The surrounding text colour when left out.' },
    { name: 'surface', type: 'string', description: 'Colour inside the shapes, which should match the background behind the drawing.' },
    { name: 'lift', type: 'number', default: '30', description: 'How far the chosen tile rises, up to 60.' },
    { name: 'stagger', type: 'number', default: '40', description: 'Delay between neighbouring tiles, in milliseconds.' },
    { name: 'autoplay', type: 'boolean', default: 'true', description: 'Walks through the tiles by itself until someone uses it. Off for reduced motion.' },
    { name: 'showLabel', type: 'boolean', default: 'true', description: 'Names the chosen component in the corner.' },
  ],
  controls: [
    { type: 'color', prop: 'accent', label: 'Accent', default: '' },
    { type: 'color', prop: 'color', label: 'Line colour', default: '' },
    { type: 'color', prop: 'surface', label: 'Fill colour', default: '' },
    { type: 'range', prop: 'lift', label: 'Lift', min: 0, max: 60, step: 2, default: 30 },
    { type: 'range', prop: 'stagger', label: 'Stagger', min: 0, max: 90, step: 5, default: 40 },
    { type: 'boolean', prop: 'autoplay', label: 'Autoplay', default: true },
    { type: 'boolean', prop: 'showLabel', label: 'Label', default: true },
  ],
  presets: [
    { name: 'Ink', values: {} },
    { name: 'Lime', values: { accent: '#65a30d' } },
    { name: 'Violet', values: { accent: '#7c3aed', color: '#8b7fb8' } },
    { name: 'Slow wave', values: { stagger: 90, lift: 46 } },
  ],
  usage: `import { LineRack } from '@/components/ui/line-rack'

export function Example() {
  return <LineRack className="max-w-xl" />
}`,
  related: ['fan-cards'],
}
