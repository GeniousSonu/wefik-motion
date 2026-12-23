import type { ComponentMeta } from '../types'

export const lightLines: ComponentMeta = {
  name: 'light-lines',
  title: 'Light Lines',
  description: 'A gradient crossed by thin lines, with bright dashes running up and down them. Pure SVG, so it works everywhere.',
  category: 'backgrounds',
  addedIn: '0.3.0',
  tags: ['vertical lines', 'moving dashes', 'svg background', 'data streams', 'gradient stripes', 'no webgl'],
  about: {
    use: 'A dependable backdrop for infrastructure, networking and fintech pages that must look alive on any machine, including locked-down browsers with WebGL off. Text sits comfortably on it at low line opacity. It does not react to the pointer at all; choose Shape Grid or Iron Filings when visitors should be able to play.',
    how: 'An SVG of thin lines over a CSS gradient, stretched to its box, with bright dashes moved by transforms from a small requestAnimationFrame loop. No canvas or shader is used, and cost stays low, rising with glow. It pauses off screen and in hidden tabs. Reduced motion leaves the dashes parked. Touch screens see the same thing.',
  },
  fill: true,
  dependencies: [],
  registryDependencies: ['utils'],
  files: [{ path: 'registry/ui/light-lines.tsx', type: 'registry:ui' }],
  props: [
    { name: 'children', type: 'ReactNode', description: 'Content above the lines.' },
    { name: 'linesOpacity', type: 'number', default: '0.05', description: 'Opacity of the static lines, from 0 to 1.' },
    { name: 'lightsOpacity', type: 'number', default: '0.9', description: 'Opacity of the moving dashes, from 0 to 1.' },
    { name: 'speed', type: 'number', default: '1', description: 'How fast the dashes run. 0 stops them.' },
    { name: 'direction', type: "'mixed' | 'down' | 'up'", default: "'mixed'", description: 'Which way the dashes run: each line has its own way, or all of them run one way.' },
    { name: 'gradientFrom', type: 'string', default: "'#2462F6'", description: 'Colour at the start of the gradient, as a hex value.' },
    { name: 'gradientTo', type: 'string', default: "'#5999F8'", description: 'Colour at the end of the gradient, as a hex value.' },
    { name: 'gradientAngle', type: 'number', default: '180', description: 'Angle of the gradient in degrees. 180 runs from top to bottom.' },
    { name: 'lightColor', type: 'string', default: "'#ffffff'", description: 'Colour of the moving dashes.' },
    { name: 'lineColor', type: 'string', default: "'#ffffff'", description: 'Colour of the static lines.' },
    { name: 'glow', type: 'number', default: '0', description: 'A soft glow around the dashes, in pixels. 0 turns it off.' },
  ],
  controls: [
    { type: 'color', prop: 'gradientFrom', label: 'Gradient from', default: '#2462F6' },
    { type: 'color', prop: 'gradientTo', label: 'Gradient to', default: '#5999F8' },
    { type: 'range', prop: 'gradientAngle', label: 'Gradient angle', min: 0, max: 360, step: 5, default: 180 },
    { type: 'color', prop: 'lightColor', label: 'Dash colour', default: '#ffffff' },
    { type: 'color', prop: 'lineColor', label: 'Line colour', default: '#ffffff' },
    { type: 'select', prop: 'direction', label: 'Direction', options: ['mixed', 'down', 'up'], default: 'mixed' },
    { type: 'range', prop: 'speed', label: 'Speed', min: 0, max: 5, step: 0.1, default: 1 },
    { type: 'range', prop: 'linesOpacity', label: 'Line opacity', min: 0, max: 1, step: 0.01, default: 0.05 },
    { type: 'range', prop: 'lightsOpacity', label: 'Dash opacity', min: 0, max: 1, step: 0.05, default: 0.9 },
    { type: 'range', prop: 'glow', label: 'Glow', min: 0, max: 24, step: 1, default: 0 },
  ],
  presets: [
    { name: 'Classic', values: {} },
    { name: 'Midnight', values: { gradientFrom: '#020617', gradientTo: '#1e3a8a', lightColor: '#7dd3fc', lineColor: '#7dd3fc', linesOpacity: 0.1, glow: 6 } },
    { name: 'Rain', values: { direction: 'down', speed: 2.2, lightsOpacity: 0.7, gradientFrom: '#0f172a', gradientTo: '#334155', lightColor: '#cbd5e1', lineColor: '#cbd5e1', linesOpacity: 0.08 } },
    { name: 'Rising', values: { direction: 'up', speed: 1.4, gradientFrom: '#7c2d12', gradientTo: '#fb923c', gradientAngle: 0, lightColor: '#fff7ed', lineColor: '#fff7ed' } },
    { name: 'Neon', values: { gradientFrom: '#000000', gradientTo: '#1a0526', lightColor: '#f0abfc', lineColor: '#e879f9', linesOpacity: 0.2, lightsOpacity: 1, glow: 14, speed: 1.3 } },
    { name: 'Grid', values: { linesOpacity: 0.35, lightsOpacity: 0.6, speed: 0.6, gradientFrom: '#0b1220', gradientTo: '#0b1220', lightColor: '#38bdf8', lineColor: '#38bdf8' } },
    { name: 'Slow drift', values: { speed: 0.25, lightsOpacity: 1, glow: 4 } },
    { name: 'Diagonal', values: { gradientAngle: 135, gradientFrom: '#4c1d95', gradientTo: '#db2777', speed: 1.2 } },
    { name: 'Circuit', values: { gradientFrom: '#022c22', gradientTo: '#064e3b', lightColor: '#4ade80', lineColor: '#4ade80', linesOpacity: 0.18, glow: 5, speed: 1.6, direction: 'down' } },
    { name: 'Paper', values: { gradientFrom: '#f5f5f4', gradientTo: '#e7e5e4', lightColor: '#1c1917', lineColor: '#1c1917', linesOpacity: 0.12, lightsOpacity: 0.8, speed: 0.8 } },
    { name: 'Still', values: { speed: 0, lightsOpacity: 0.9 } },
  ],
  snippet: { children: '<h1>Light lines</h1>' },
  usage: `import { LightLines } from '@/components/ui/light-lines'

export function Example() {
  return (
    <LightLines className="grid min-h-[28rem] place-items-center">
      <h1 className="text-5xl font-semibold text-white">Light lines</h1>
    </LightLines>
  )
}`,
  related: ['topography', 'gradient-ascii'],
}
