import type { ComponentMeta } from '../types'

export const gradientAscii: ComponentMeta = {
  name: 'gradient-ascii',
  title: 'Gradient ASCII',
  description: 'A soft gradient drawn in text characters, in WebGL. The characters scramble where the pointer passes and ripple when you click.',
  category: 'backgrounds',
  addedIn: '0.3.0',
  tags: ['ascii art background', 'text characters', 'terminal aesthetic', 'retro tech', 'interactive canvas', 'matrix'],
  about: {
    use: 'Fits developer tools, hacker-themed events and type-driven studios that want colour with a monospace grain. Change shape, characters and cellSize to go from fine texture to chunky blocks. Characters behind small body copy hurt reading, so keep text on a solid panel. For dots without letters, try Dither Field.',
    how: 'A WebGL 2 pipeline paints a gradient and stamps glyphs over it with glow and grain; pointer movement scrambles characters and a click or tap sends a ripple. Without WebGL 2 it draws each character with Canvas 2D, throttled and without the extra effects. Scrolled out of view, it pauses. Under reduced motion it stays still and ignores interaction.',
  },
  fill: true,
  dependencies: [],
  registryDependencies: ['utils'],
  files: [{ path: 'registry/ui/gradient-ascii.tsx', type: 'registry:ui' }],
  props: [
    { name: 'children', type: 'ReactNode', description: 'Content above the picture.' },
    { name: 'colors', type: 'string[]', default: "['#1e3fd8', '#f6f8ff', '#a5d8ff', '#38bdf8']", description: 'The colours of the gradient, from dark to light. Any CSS colours, up to eight.' },
    { name: 'shape', type: "'horizon' | 'pinch' | 'rise' | 'eclipse'", default: "'horizon'", description: 'The shape the light takes.' },
    { name: 'characters', type: 'string', default: "' =+xX0S8#@'", description: 'The characters, from the faintest to the heaviest.' },
    { name: 'cellSize', type: 'number', default: '18', description: 'Height of one character cell in pixels.' },
    { name: 'density', type: 'number', default: '0.8', description: 'How many of the cells show a character, from 0 to 1.' },
    { name: 'glyphOpacity', type: 'number', default: '0.85', description: 'Opacity of the characters.' },
    { name: 'glow', type: 'number', default: '0.2', description: 'A soft glow around the characters.' },
    { name: 'depthOfField', type: 'number', default: '0', description: 'How many characters are blurred, as if out of focus.' },
    { name: 'flicker', type: 'number', default: '0.2', description: 'How much the characters flicker between neighbours.' },
    { name: 'softness', type: 'number', default: '0.5', description: "Softness of the shape's edge." },
    { name: 'scale', type: 'number', default: '1', description: 'Size of the shape.' },
    { name: 'flow', type: 'number', default: '0.5', description: 'How much the shape drifts and bends.' },
    { name: 'speed', type: 'number', default: '1', description: 'How fast everything moves. 0 freezes it.' },
    { name: 'gradientOpacity', type: 'number', default: '0.9', description: 'Opacity of the gradient under the characters.' },
    { name: 'grain', type: 'number', default: '0.08', description: 'Film grain over the picture.' },
    { name: 'variation', type: 'number', default: '0', description: 'A different arrangement of the same shape.' },
    { name: 'mouseInteraction', type: 'boolean', default: 'true', description: 'The characters scramble where the pointer passes.' },
    { name: 'scrambleRadius', type: 'number', default: '0.1', description: 'How far from the pointer the characters scramble, as a share of the height.' },
    { name: 'clickEffect', type: "'wave' | 'burst' | 'none'", default: "'wave'", description: 'What a click does.' },
    { name: 'intro', type: 'boolean', default: 'true', description: "The picture builds up from the shape's edge when it first appears." },
    { name: 'lightMode', type: 'boolean', default: 'false', description: 'Draws dark characters for a pale background.' },
    { name: 'fontFamily', type: 'string', description: 'Font of the characters. A monospaced one looks best.' },
    { name: 'dpr', type: 'number', description: "Pixel ratio of the canvas. Defaults to the screen's, up to 2." },
  ],
  controls: [
    { type: 'color', prop: 'color1', label: 'Colour 1 (dark)', default: '#1e3fd8', demoOnly: true },
    { type: 'color', prop: 'color2', label: 'Colour 2', default: '#f6f8ff', demoOnly: true },
    { type: 'color', prop: 'color3', label: 'Colour 3', default: '#a5d8ff', demoOnly: true },
    { type: 'color', prop: 'color4', label: 'Colour 4 (light)', default: '#38bdf8', demoOnly: true },
    { type: 'select', prop: 'shape', label: 'Shape', options: ['horizon', 'pinch', 'rise', 'eclipse'], default: 'horizon' },
    { type: 'text', prop: 'characters', label: 'Characters', default: ' =+xX0S8#@' },
    { type: 'range', prop: 'cellSize', label: 'Cell size', min: 6, max: 64, step: 1, default: 18 },
    { type: 'range', prop: 'density', label: 'Density', min: 0, max: 1, step: 0.05, default: 0.8 },
    { type: 'range', prop: 'glyphOpacity', label: 'Character opacity', min: 0, max: 1, step: 0.05, default: 0.85 },
    { type: 'range', prop: 'glow', label: 'Glow', min: 0, max: 2, step: 0.05, default: 0.2 },
    { type: 'range', prop: 'depthOfField', label: 'Depth of field', min: 0, max: 1, step: 0.05, default: 0 },
    { type: 'range', prop: 'flicker', label: 'Flicker', min: 0, max: 1, step: 0.05, default: 0.2 },
    { type: 'range', prop: 'softness', label: 'Softness', min: 0, max: 1, step: 0.05, default: 0.5 },
    { type: 'range', prop: 'scale', label: 'Scale', min: 0.4, max: 2.5, step: 0.05, default: 1 },
    { type: 'range', prop: 'flow', label: 'Flow', min: 0, max: 2, step: 0.05, default: 0.5 },
    { type: 'range', prop: 'speed', label: 'Speed', min: 0, max: 4, step: 0.1, default: 1 },
    { type: 'range', prop: 'gradientOpacity', label: 'Gradient opacity', min: 0, max: 1, step: 0.05, default: 0.9 },
    { type: 'range', prop: 'grain', label: 'Grain', min: 0, max: 0.4, step: 0.01, default: 0.08 },
    { type: 'range', prop: 'variation', label: 'Variation', min: 0, max: 20, step: 1, default: 0 },
    { type: 'boolean', prop: 'mouseInteraction', label: 'Scramble on hover', default: true },
    { type: 'range', prop: 'scrambleRadius', label: 'Scramble radius', min: 0.02, max: 0.4, step: 0.01, default: 0.1 },
    { type: 'select', prop: 'clickEffect', label: 'Click effect', options: ['wave', 'burst', 'none'], default: 'wave' },
    { type: 'boolean', prop: 'intro', label: 'Intro animation', default: true },
    { type: 'boolean', prop: 'lightMode', label: 'Light mode', default: false },
  ],
  presets: [
    { name: 'Horizon', values: {} },
    { name: 'Sunrise', values: { shape: 'rise', color1: '#7a1d3a', color2: '#ffd27a', color3: '#ff9a5a', color4: '#ff5d73', softness: 0.8, scale: 1.2 } },
    { name: 'Beam', values: { shape: 'pinch', color1: '#3b0764', color2: '#f5d0fe', color3: '#e879f9', color4: '#a855f7', cellSize: 16, density: 0.9 } },
    { name: 'Eclipse', values: { shape: 'eclipse', color1: '#111827', color2: '#fde68a', color3: '#fbbf24', color4: '#f59e0b', softness: 0.7, glow: 0.6, cellSize: 14 } },
    { name: 'Matrix', values: { shape: 'rise', characters: ' 01', color1: '#052e16', color2: '#bbf7d0', color3: '#4ade80', color4: '#22c55e', cellSize: 14, density: 1, speed: 1.6, flicker: 0.6, glow: 0.5 } },
    { name: 'Fine mesh', values: { cellSize: 8, density: 1, glow: 0, characters: ' .:-=+*#', glyphOpacity: 0.9, flicker: 0.1 } },
    { name: 'Chunky', values: { cellSize: 36, characters: ' ·+#@', density: 0.9, glow: 0.4, shape: 'pinch', scale: 1.3 } },
    { name: 'Dusty', values: { density: 0.4, flicker: 0.7, grain: 0.22, glyphOpacity: 0.7, depthOfField: 0.5, color1: '#3f2a14', color2: '#fef3c7', color3: '#fcd34d', color4: '#d97706' } },
    { name: 'Blueprint', values: { characters: ' ·+xX', color1: '#0b2a6b', color2: '#e0f2fe', color3: '#7dd3fc', color4: '#0ea5e9', density: 0.7, cellSize: 20, flow: 0.2, speed: 0.5, grain: 0.03 } },
    { name: 'Wide sky', values: { shape: 'horizon', scale: 1.8, softness: 1, flow: 1.2, color1: '#0f172a', color2: '#e2e8f0', color3: '#93c5fd', color4: '#6366f1', cellSize: 22 } },
    { name: 'Paper', values: { lightMode: true, color1: '#1d4ed8', color2: '#bfdbfe', color3: '#60a5fa', color4: '#1e40af', density: 0.9, glow: 0, grain: 0.04 } },
    { name: 'Still', values: { speed: 0, flow: 0, flicker: 0, mouseInteraction: false, clickEffect: 'none' } },
  ],
  snippet: { children: '<h1>Gradient ASCII</h1>' },
  usage: `import { GradientAscii } from '@/components/ui/gradient-ascii'

export function Example() {
  return (
    <GradientAscii
      className="grid min-h-[28rem] place-items-center bg-black"
      colors={['#1e3fd8', '#f6f8ff', '#a5d8ff', '#38bdf8']}
      shape="horizon"
    >
      <h1 className="text-5xl font-semibold text-white">Gradient ASCII</h1>
    </GradientAscii>
  )
}`,
  related: ['particle-rays', 'light-lines'],
}
