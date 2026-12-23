import type { ComponentMeta } from '../types'

export const blueprintGrid: ComponentMeta = {
  name: 'blueprint-grid',
  title: 'Blueprint Grid',
  description: 'Drawing paper with a crosshair that follows the mouse and reads out its position.',
  category: 'backgrounds',
  addedIn: '0.4.0',
  fill: true,
  playable: true,
  tags: ['blueprint', 'grid', 'technical', 'crosshair', 'coordinates', 'chart', 'background'],
  about: {
    use: 'For tools, engineering, architecture and anything measured. The crosshair gives people something to play with while they read, and the grid stays quiet behind text. If you want the lines without the instrument, turn both the crosshair and the coordinates off.',
    how: 'The grid is four CSS gradients, so it costs nothing to draw and scales to any size. The crosshair and its label are moved by writing a transform straight to the elements as the mouse moves, without rendering the component again. The label changes sides near the edges. Touch screens get the grid alone.',
  },
  dependencies: [],
  registryDependencies: ['utils'],
  files: [{ path: 'registry/ui/blueprint-grid.tsx', type: 'registry:ui' }],
  props: [
    { name: 'children', type: 'ReactNode', description: 'What stands in front.' },
    { name: 'background', type: 'string', description: 'Background colour.' },
    { name: 'lineColor', type: 'string', description: 'Colour of the grid. The fine lines are the same colour, fainter.' },
    { name: 'accentColor', type: 'string', description: 'Colour of the crosshair and the coordinates.' },
    { name: 'gap', type: 'number', default: "48", description: 'Pixels between the strong lines.' },
    { name: 'divisions', type: 'number', default: "4", description: 'How many fine squares fit between two strong lines.' },
    { name: 'crosshair', type: 'boolean', default: "true", description: 'Two lines that follow the mouse.' },
    { name: 'showCoords', type: 'boolean', default: "true", description: 'The position of the mouse, in pixels, beside the crosshair.' },
  ],
  controls: [
    { type: 'range', prop: 'gap', label: 'Large squares (px)', min: 24, max: 120, step: 4, default: 48 },
    { type: 'range', prop: 'divisions', label: 'Fine squares', min: 1, max: 10, step: 1, default: 4 },
    { type: 'boolean', prop: 'crosshair', label: 'Crosshair', default: true },
    { type: 'boolean', prop: 'showCoords', label: 'Coordinates', default: true },
    { type: 'color', prop: 'background', label: 'Background', default: '' },
    { type: 'color', prop: 'lineColor', label: 'Lines', default: '' },
    { type: 'color', prop: 'accentColor', label: 'Crosshair colour', default: '' },
  ],
  presets: [
    { name: 'Blueprint', values: {} },
    { name: 'Graph paper', values: { gap: 60, divisions: 10 } },
    { name: 'Wide', values: { gap: 96, divisions: 2 } },
  ],
  snippet: { children: '<p>Your content</p>' },
  usage: `import { BlueprintGrid } from '@/components/ui/blueprint-grid'

export function Example() {
  return (
    <BlueprintGrid className="grid min-h-80 place-items-center rounded-2xl">
      <h2 className="text-3xl font-bold text-white">Move to measure</h2>
    </BlueprintGrid>
  )
}`,
  related: ['dot-grid', 'hex-cells', 'circuit-traces'],
}
