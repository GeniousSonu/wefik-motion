import type { ComponentMeta } from '../types'

export const neonPanes: ComponentMeta = {
  name: 'neon-panes',
  title: 'Neon Panes',
  description: 'A long row of thick glass panes, one behind another, their edges lit in neon. A slow wave runs down the row, the far panes fall out of focus, and the row turns a little towards the pointer. Pure CSS 3D.',
  category: 'backgrounds',
  addedIn: '0.3.0',
  tags: ['css 3d', 'glass panels', 'neon edges', 'synthwave', 'depth of field', 'no webgl background'],
  about: {
    use: 'Sets an architectural, night-club mood behind a music, fashion or hardware headline, especially where WebGL cannot be relied on. The row of panes occupies the middle of the frame and competes with centred copy, so place text to one side or raise its contrast. Ember Slats is the flatter, shader-drawn alternative.',
    how: 'Each pane is a pair of DOM faces in CSS 3D, lifted by a staggered keyframe wave, with blur on distant ones and a slight turn of the row towards the pointer. No canvas is used. Many panes with blur and glow can strain weak GPUs. Animation pauses off screen; reduced motion stops the wave and the turn.',
  },
  fill: true,
  dependencies: [],
  registryDependencies: ['utils', 'use-motion-safe', 'use-on-screen'],
  files: [{ path: 'registry/ui/neon-panes.tsx', type: 'registry:ui' }],
  props: [
    { name: 'children', type: 'ReactNode', description: 'Content above the panes.' },
    { name: 'color', type: 'string', default: "'#8a3dff'", description: 'Colour of the glass and its glow, as a hex value.' },
    { name: 'edgeColor', type: 'string', default: "'#d2b4ff'", description: 'Colour of the lit edges.' },
    { name: 'backgroundColor', type: 'string', default: "'#030106'", description: 'Colour behind the panes.' },
    { name: 'count', type: 'number', default: '16', description: 'How many panes stand in the row, from 2 to 40.' },
    { name: 'size', type: 'number', default: '380', description: 'Height of a pane in pixels.' },
    { name: 'aspect', type: 'number', default: '0.62', description: 'Width of a pane as a share of its height.' },
    { name: 'gap', type: 'number', default: '52', description: 'Space between one pane and the next, in pixels.' },
    { name: 'radius', type: 'number', default: '16', description: 'Corner radius of the panes, in pixels.' },
    { name: 'thickness', type: 'number', default: '7', description: 'How thick the glass is, in pixels.' },
    { name: 'angle', type: 'number', default: '58', description: 'How far round the row is turned, in degrees. 0 looks straight down it; 90 sees it side on.' },
    { name: 'tilt', type: 'number', default: '24', description: 'How far the row leans, in degrees.' },
    { name: 'wave', type: 'number', default: '16', description: 'How high the wave lifts each pane, in pixels. 0 holds them level.' },
    { name: 'speed', type: 'number', default: '1', description: 'How fast the wave runs down the row. 0 holds it still.' },
    { name: 'glow', type: 'number', default: '0.7', description: 'How strongly the panes glow, from 0 to 1.' },
    { name: 'depthBlur', type: 'number', default: '0.6', description: 'How blurred the panes far from the focus are, from 0 to 1.' },
    { name: 'interactive', type: 'boolean', default: 'true', description: 'The row turns a little towards the pointer.' },
  ],
  controls: [
    { type: 'color', prop: 'color', label: 'Glass', default: '#8a3dff' },
    { type: 'color', prop: 'edgeColor', label: 'Edges', default: '#d2b4ff' },
    { type: 'color', prop: 'backgroundColor', label: 'Background', default: '#030106' },
    { type: 'range', prop: 'count', label: 'Panes', min: 4, max: 30, step: 1, default: 16 },
    { type: 'range', prop: 'size', label: 'Pane height', min: 120, max: 620, step: 10, default: 380 },
    { type: 'range', prop: 'aspect', label: 'Pane width', min: 0.3, max: 1.2, step: 0.02, default: 0.62 },
    { type: 'range', prop: 'gap', label: 'Gap', min: 16, max: 120, step: 2, default: 52 },
    { type: 'range', prop: 'radius', label: 'Corners', min: 0, max: 60, step: 1, default: 16 },
    { type: 'range', prop: 'thickness', label: 'Thickness', min: 0, max: 24, step: 1, default: 7 },
    { type: 'range', prop: 'angle', label: 'Angle', min: 0, max: 85, step: 1, default: 58 },
    { type: 'range', prop: 'tilt', label: 'Tilt', min: -60, max: 60, step: 1, default: 24 },
    { type: 'range', prop: 'wave', label: 'Wave', min: 0, max: 60, step: 1, default: 16 },
    { type: 'range', prop: 'speed', label: 'Speed', min: 0, max: 3, step: 0.1, default: 1 },
    { type: 'range', prop: 'glow', label: 'Glow', min: 0, max: 1, step: 0.05, default: 0.7 },
    { type: 'range', prop: 'depthBlur', label: 'Depth blur', min: 0, max: 1, step: 0.05, default: 0.6 },
    { type: 'boolean', prop: 'interactive', label: 'Reacts to pointer', default: true },
  ],
  presets: [
    { name: 'Violet', values: {} },
    { name: 'Ice', values: { color: '#2aa8ff', edgeColor: '#c8ecff', backgroundColor: '#010409' } },
    { name: 'Rose', values: { color: '#ff3d7f', edgeColor: '#ffc2d6', backgroundColor: '#070104' } },
    { name: 'Corridor', values: { angle: 20, tilt: 0, count: 24, gap: 70, depthBlur: 0.4 } },
    { name: 'Still', values: { speed: 0 } },
  ],
  snippet: { children: '<h1>Neon Panes</h1>' },
  usage: `import { NeonPanes } from '@/components/ui/neon-panes'

export function Example() {
  return (
    <NeonPanes className="grid min-h-screen place-items-center">
      <h1 className="text-5xl font-bold text-white">Neon Panes</h1>
    </NeonPanes>
  )
}`,
  related: ['aurora-ribbon', 'light-fall', 'ember-slats'],
}
