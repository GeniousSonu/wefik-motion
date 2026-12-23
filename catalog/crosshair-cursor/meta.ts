import type { ComponentMeta } from '../types'

export const crosshairCursor: ComponentMeta = {
  name: 'crosshair-cursor',
  fill: true,
  title: 'Crosshair Cursor',
  description: 'Full-bleed horizontal and vertical crosshair lines that follow the pointer, with an optional coordinate readout.',
  category: 'cursor',
  addedIn: '0.4.0',
  playable: true,
  tags: ['cursor', 'crosshair', 'coordinates', 'precision', 'technical', 'grid', 'pointer'],
  about: {
    use: 'Works well on data visualisation canvases, design tools, photography showcases, and any technical UI that benefits from a precision reticle. The coordinate readout works without setState  -  it writes directly to the DOM text node.',
    how: 'Two absolutely-positioned `<div>` elements act as the horizontal and vertical lines. `pointermove` moves them via `style.transform` (translateX / translateY), so only the GPU composite layer changes  -  no layout is triggered. Fade-in/out on enter and leave uses CSS `opacity transition`. The coordinate label similarly updates its transform and textContent directly. On touch it follows a finger drawn sideways, and swiping up or down scrolls the page as always.',
  },
  dependencies: [],
  registryDependencies: ['utils', 'use-fine-pointer', 'use-motion-safe'],
  files: [{ path: 'registry/ui/crosshair-cursor.tsx', type: 'registry:ui' }],
  props: [
    { name: 'children', type: 'ReactNode', description: 'Content the cursor effect is scoped to.' },
    { name: 'color', type: 'string', description: 'Line colour. Inherits from text colour.' },
    { name: 'thickness', type: 'number', default: '1', description: 'Line thickness in pixels.' },
    { name: 'showCoords', type: 'boolean', default: 'true', description: 'Show x,y coordinate label near the cursor.' },
    { name: 'dash', type: '[number, number]', description: 'Dash pattern [dash, gap] in pixels. Omit for solid.' },
  ],
  controls: [
    { type: 'boolean', prop: 'showCoords', label: 'Show coordinates', default: true },
    { type: 'range', prop: 'thickness', label: 'Thickness (px)', min: 0.5, max: 4, step: 0.5, default: 1 },
    { type: 'color', prop: 'color', label: 'Line colour', default: '' },
  ],
  presets: [
    { name: 'Default', values: {} },
    { name: 'Dashed', values: { dash: [6, 4], thickness: 1 } },
    { name: 'Technical', values: { color: '#22c55e', showCoords: true, thickness: 0.5 } },
    { name: 'Bold', values: { thickness: 2, color: '#f97316', showCoords: false } },
  ],
  snippet: { children: '<div>Your content</div>' },
  usage: `import { CrosshairCursor } from '@/components/ui/crosshair-cursor'

export function Example() {
  return (
    <CrosshairCursor className="relative min-h-80 bg-neutral-950 text-green-500">
      <p>Hover here</p>
    </CrosshairCursor>
  )
}`,
  related: ['blueprint-grid', 'blend-cursor', 'label-cursor'],
}
