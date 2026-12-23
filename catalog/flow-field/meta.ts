import type { ComponentMeta } from '../types'

export const flowField: ComponentMeta = {
  name: 'flow-field',
  title: 'Flow Field',
  description: 'Thousands of glowing particles ride a slowly changing flow and leave luminous trails. The pointer swirls, repels or attracts them, and a click sends out a burst. Plain Canvas 2D.',
  category: 'backgrounds',
  addedIn: '0.3.0',
  tags: ['particle trails', 'perlin noise', 'generative art', 'vector field', 'swirl cursor', 'canvas particles'],
  about: {
    use: 'For generative-art flavour on a data, AI or music site, where the trails can stand for movement of traffic or ideas. Ten presets cover silk, rivers, storms and magnetism. It is visually restless behind paragraphs, so frame it around a headline. Mesh Gradient is the calm choice for reading surfaces.',
    how: 'Particles follow a noise-derived direction field on Canvas 2D, fading the last frame instead of clearing it to leave trails. The mouse or a moving finger swirls, pushes or pulls them; a click bursts. Cost grows with density and area. Off-screen frames are skipped. Reduced motion draws the trails once as a still picture.',
  },
  fill: true,
  dependencies: [],
  registryDependencies: ['utils'],
  files: [{ path: 'registry/ui/flow-field.tsx', type: 'registry:ui' }],
  props: [
    { name: 'children', type: 'ReactNode', description: 'Content above the flow.' },
    { name: 'colors', type: 'string[]', default: "['#7c5cff', '#22d3ee', '#34d399', '#f472b6']", description: 'Colours of the trails. Any hex values; the particles are shared out between them.' },
    { name: 'background', type: 'string', default: "'#07060d'", description: 'Colour behind the trails.' },
    { name: 'field', type: "'curl' | 'angle' | 'spiral' | 'waves'", default: "'curl'", description: 'The shape of the flow: swirling curls, smooth drifting angles, a spiral round the middle, or horizontal rivers.' },
    { name: 'colorBy', type: "'direction' | 'speed' | 'position'", default: "'direction'", description: "What decides a particle's colour." },
    { name: 'density', type: 'number', default: '1', description: 'How many particles, as a multiple of the default for the size of the picture.' },
    { name: 'speed', type: 'number', default: '1', description: 'How fast the particles travel.' },
    { name: 'scale', type: 'number', default: '1', description: 'Size of the features in the flow. Higher gives smaller, tighter curls.' },
    { name: 'turbulence', type: 'number', default: '1', description: 'How irregular the flow is.' },
    { name: 'evolve', type: 'number', default: '0.15', description: 'How quickly the flow itself slowly changes shape. 0 freezes it.' },
    { name: 'trail', type: 'number', default: '0.85', description: 'How long the trails are, from 0 to 1.' },
    { name: 'lineWidth', type: 'number', default: '1', description: 'Thickness of a trail in pixels.' },
    { name: 'opacity', type: 'number', default: '0.8', description: 'Brightness of the trails, from 0 to 1.' },
    { name: 'glow', type: 'boolean', default: 'true', description: 'Add a soft glow around the trails.' },
    { name: 'lightMode', type: 'boolean', default: 'false', description: 'Draw dark trails with normal blending, for a pale background.' },
    { name: 'pointer', type: "'swirl' | 'repel' | 'attract' | 'none'", default: "'swirl'", description: 'What the pointer does to the particles near it.' },
    { name: 'pointerRadius', type: 'number', default: '18', description: 'How far the pointer reaches, as a percent of the shorter side.' },
    { name: 'pointerStrength', type: 'number', default: '1', description: 'How strongly the pointer pushes the particles.' },
    { name: 'clickBurst', type: 'boolean', default: 'true', description: 'Send a burst outward when you click.' },
  ],
  controls: [
    { type: 'select', prop: 'paletteName', label: 'Palette', options: ['Aurora', 'Ember', 'Ocean', 'Mono', 'Candy', 'Forest', 'Ink'], default: 'Aurora', demoOnly: true },
    { type: 'color', prop: 'background', label: 'Background', default: '#07060d' },
    { type: 'select', prop: 'field', label: 'Flow', options: ['curl', 'angle', 'spiral', 'waves'], default: 'curl' },
    { type: 'select', prop: 'colorBy', label: 'Colour by', options: ['direction', 'speed', 'position'], default: 'direction' },
    { type: 'range', prop: 'density', label: 'Density', min: 0.2, max: 3, step: 0.05, default: 1 },
    { type: 'range', prop: 'speed', label: 'Speed', min: 0, max: 4, step: 0.05, default: 1 },
    { type: 'range', prop: 'scale', label: 'Scale', min: 0.2, max: 4, step: 0.05, default: 1 },
    { type: 'range', prop: 'turbulence', label: 'Turbulence', min: 0, max: 3, step: 0.05, default: 1 },
    { type: 'range', prop: 'evolve', label: 'Evolve', min: 0, max: 1, step: 0.01, default: 0.15 },
    { type: 'range', prop: 'trail', label: 'Trail length', min: 0, max: 1, step: 0.01, default: 0.85 },
    { type: 'range', prop: 'lineWidth', label: 'Line width', min: 0.4, max: 4, step: 0.1, default: 1 },
    { type: 'range', prop: 'opacity', label: 'Brightness', min: 0.1, max: 1, step: 0.05, default: 0.8 },
    { type: 'boolean', prop: 'glow', label: 'Glow', default: true },
    { type: 'boolean', prop: 'lightMode', label: 'Light mode', default: false },
    { type: 'select', prop: 'pointer', label: 'Pointer', options: ['swirl', 'repel', 'attract', 'none'], default: 'swirl' },
    { type: 'range', prop: 'pointerRadius', label: 'Pointer reach', min: 5, max: 50, step: 1, default: 18 },
    { type: 'range', prop: 'pointerStrength', label: 'Pointer strength', min: 0, max: 4, step: 0.1, default: 1 },
    { type: 'boolean', prop: 'clickBurst', label: 'Click burst', default: true },
  ],
  presets: [
    { name: 'Silk', values: {} },
    { name: 'Currents', values: { field: 'angle', scale: 0.6, turbulence: 0.6, trail: 0.92, density: 1.3, lineWidth: 0.8, paletteName: 'Ocean', colorBy: 'direction' } },
    { name: 'Whirlpool', values: { field: 'spiral', scale: 0.8, trail: 0.9, pointer: 'attract', pointerStrength: 1.6, paletteName: 'Candy', colorBy: 'position' } },
    { name: 'Rivers', values: { field: 'waves', scale: 0.5, turbulence: 0.4, speed: 1.3, trail: 0.9, colorBy: 'speed', paletteName: 'Forest', density: 1.2 } },
    { name: 'Storm', values: { field: 'curl', scale: 2.4, turbulence: 1.8, speed: 1.8, trail: 0.7, density: 1.6, paletteName: 'Mono', evolve: 0.4 } },
    { name: 'Hair', values: { field: 'angle', scale: 1.6, trail: 0.97, lineWidth: 0.6, density: 2.2, speed: 0.5, paletteName: 'Aurora', opacity: 0.6 } },
    { name: 'Embers', values: { field: 'curl', paletteName: 'Ember', density: 0.6, lineWidth: 2, speed: 0.9, trail: 0.8, evolve: 0.4, background: '#0d0504', colorBy: 'speed' } },
    { name: 'Magnet', values: { field: 'curl', pointer: 'repel', pointerStrength: 2.2, pointerRadius: 28, paletteName: 'Aurora', trail: 0.88 } },
    { name: 'Calm', values: { speed: 0.35, evolve: 0.05, trail: 0.93, density: 0.8, scale: 0.7, paletteName: 'Ocean', opacity: 0.7 } },
    { name: 'Ink', values: { lightMode: true, background: '#f5f5f4', paletteName: 'Ink', field: 'angle', scale: 0.9, trail: 0.92, lineWidth: 0.9, opacity: 0.55, density: 1.2, glow: false } },
  ],
  snippet: { children: '<h1>Flow field</h1>' },
  usage: `import { FlowField } from '@/components/ui/flow-field'

export function Example() {
  return (
    <FlowField className="grid min-h-[30rem] place-items-center" colors={['#7c5cff', '#22d3ee', '#f472b6']}>
      <h1 className="text-5xl font-semibold text-white">Flow field</h1>
    </FlowField>
  )
}`,
  related: ['slime-mold', 'iron-filings'],
}
