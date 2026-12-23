import type { ComponentMeta } from '../types'

export const moltenFlow: ComponentMeta = {
  name: 'molten-flow',
  title: 'Molten Flow',
  description: 'Slow folds of flame, smoke or silk in WebGL. The flow bends away from the pointer and warms where it passes.',
  category: 'backgrounds',
  addedIn: '0.3.0',
  tags: ['fire background', 'smoke effect', 'lava', 'domain warping', 'flowing noise', 'silk animation'],
  about: {
    use: 'Gives heat and slow movement to a hero for a game, an energy drink, a music event or an AI launch; recolour hot and cool and it turns into smoke, water or silk. It is busy and strongly coloured, so keep text large and bold over it. Aurora Ribbon leaves far more dark space.',
    how: 'Layered domain-warped noise runs in a WebGL 2 shader at a reduced resolution, and a Canvas 2D version at lower resolution and about thirty frames a second stands in without it. The flow bends away from a mouse or finger when interactive. It stops off screen and in hidden tabs, and reduced motion holds one frame.',
  },
  fill: true,
  dependencies: [],
  registryDependencies: ['utils'],
  files: [{ path: 'registry/ui/molten-flow.tsx', type: 'registry:ui' }],
  props: [
    { name: 'children', type: 'ReactNode', description: 'Content above the flow.' },
    { name: 'hot', type: 'string', default: "'#e6804d'", description: 'Colour of the bright parts, as a hex value.' },
    { name: 'cool', type: 'string', default: "'#800000'", description: 'Colour of the dark parts, as a hex value. It also fills the box before the first frame.' },
    { name: 'speed', type: 'number', default: '1', description: 'How fast the flow moves. 0 freezes it.' },
    { name: 'detail', type: 'number', default: '7', description: 'How fine the folds are. Higher is smaller and busier.' },
    { name: 'turbulence', type: 'number', default: '0.9', description: 'How strongly the flow bends back on itself.' },
    { name: 'balance', type: 'number', default: '0.5', description: 'Shifts the mix between the two colours.' },
    { name: 'fade', type: 'number', default: '1', description: 'How much the far end dies away, from 0 (an even field) to 2.' },
    { name: 'intensity', type: 'number', default: '1', description: 'Brightness of everything.' },
    { name: 'direction', type: "'up' | 'down' | 'left' | 'right'", default: "'up'", description: 'The way the flow runs across the screen.' },
    { name: 'interactive', type: 'boolean', default: 'true', description: 'The flow bends away from the pointer and warms where it passes.' },
    { name: 'hoverRadius', type: 'number', default: '0.3', description: 'How far from the pointer the flow reacts, in screen heights.' },
  ],
  controls: [
    { type: 'color', prop: 'hot', label: 'Bright colour', default: '#e6804d' },
    { type: 'color', prop: 'cool', label: 'Dark colour', default: '#800000' },
    { type: 'select', prop: 'direction', label: 'Direction', options: ['up', 'down', 'left', 'right'], default: 'up' },
    { type: 'range', prop: 'speed', label: 'Speed', min: 0, max: 4, step: 0.1, default: 1 },
    { type: 'range', prop: 'detail', label: 'Detail', min: 2, max: 16, step: 0.5, default: 7 },
    { type: 'range', prop: 'turbulence', label: 'Turbulence', min: 0, max: 1.6, step: 0.05, default: 0.9 },
    { type: 'range', prop: 'balance', label: 'Colour balance', min: 0, max: 1, step: 0.05, default: 0.5 },
    { type: 'range', prop: 'fade', label: 'Fade', min: 0, max: 2, step: 0.05, default: 1 },
    { type: 'range', prop: 'intensity', label: 'Intensity', min: 0.3, max: 1.6, step: 0.05, default: 1 },
    { type: 'boolean', prop: 'interactive', label: 'Reacts to pointer', default: true },
    { type: 'range', prop: 'hoverRadius', label: 'Pointer radius', min: 0.1, max: 0.8, step: 0.02, default: 0.3 },
  ],
  presets: [
    { name: 'Inferno', values: {} },
    { name: 'Lava', values: { hot: '#ff7a1a', cool: '#4a0000', detail: 4, turbulence: 1.15, speed: 0.6, intensity: 1.1 } },
    { name: 'Smoke', values: { hot: '#b8bec9', cool: '#0b0f17', detail: 9, speed: 0.5, fade: 1.3, turbulence: 0.8, balance: 0.4 } },
    { name: 'Current', values: { direction: 'right', hot: '#2dd4ff', cool: '#021a33', detail: 5, speed: 1.2, fade: 0.6 } },
    { name: 'Rapids', values: { direction: 'left', hot: '#e0f2fe', cool: '#0c4a6e', detail: 11, speed: 2.6, turbulence: 1.1, fade: 0.4 } },
    { name: 'Waterfall', values: { direction: 'down', hot: '#a5f3fc', cool: '#082f49', detail: 8, speed: 1.6, fade: 1.1 } },
    { name: 'Silk', values: { hot: '#f0abfc', cool: '#3b0764', detail: 3, speed: 0.35, turbulence: 0.5, fade: 0.5, intensity: 1.05 } },
    { name: 'Toxic', values: { hot: '#a3e635', cool: '#052e16', detail: 6, speed: 0.9, turbulence: 1.2, balance: 0.4 } },
    { name: 'Sunrise', values: { hot: '#ffd27a', cool: '#7a1d3a', fade: 1.6, detail: 4, speed: 0.4, intensity: 1.1 } },
    { name: 'Static', values: { detail: 16, speed: 1.6, turbulence: 1.1, fade: 0.3, hot: '#e5e7eb', cool: '#111827' } },
    { name: 'Still life', values: { speed: 0, detail: 5, fade: 0.9 } },
    { name: 'Playful', values: { hoverRadius: 0.7, speed: 1.4, hot: '#f472b6', cool: '#3b0764', detail: 6 } },
  ],
  snippet: { children: '<h1>Molten flow</h1>' },
  usage: `import { MoltenFlow } from '@/components/ui/molten-flow'

export function Example() {
  return (
    <MoltenFlow className="grid min-h-[28rem] place-items-center">
      <h1 className="text-5xl font-semibold text-white">Molten flow</h1>
    </MoltenFlow>
  )
}`,
  related: ['particle-rays', 'gradient-ascii'],
}
