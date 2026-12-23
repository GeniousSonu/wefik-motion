import type { ComponentMeta } from '../types'

export const blendCursor: ComponentMeta = {
  name: 'blend-cursor',
  fill: true,
  title: 'Blend Cursor',
  description: 'A disc with a CSS mix-blend-mode that inverts or colour-mixes what is under it, growing larger when hovering interactive elements.',
  category: 'cursor',
  addedIn: '0.4.0',
  playable: true,
  tags: ['cursor', 'blend', 'invert', 'difference', 'mix-blend-mode', 'pointer'],
  about: {
    use: 'Works best on pages with strong tonal contrast  -  dark backgrounds with white text, or white backgrounds with dark text  -  where the difference blend inverts colours dramatically. Good on portfolio, agency, and editorial pages. The disc grows over links and buttons automatically without needing special markup.',
    how: 'The disc follows on a spring that keeps its speed, so quick turns look round and not jerky. The spring rests as soon as it has caught up, and no frames run while the pointer is still. Its colour is mixed with what lies under it by the browser. Over links and buttons it grows. On touch it follows a finger drawn sideways, while swiping up or down scrolls the page. With reduced motion the ordinary cursor stays and nothing follows it.',
  },
  dependencies: [],
  registryDependencies: ['utils', 'use-fine-pointer', 'use-motion-safe', 'wasp', 'wasp-physics'],
  files: [{ path: 'registry/ui/blend-cursor.tsx', type: 'registry:ui' }],
  props: [
    { name: 'children', type: 'ReactNode', description: 'Content the cursor effect is scoped to.' },
    { name: 'size', type: 'number', default: '32', description: 'Diameter of the disc in pixels.' },
    { name: 'hoverSize', type: 'number', default: '60', description: 'Diameter when hovering a link or button.' },
    { name: 'blendMode', type: 'CSSProperties[mixBlendMode]', default: "'difference'", description: 'CSS mix-blend-mode.' },
    { name: 'color', type: 'string', default: "'#fff'", description: 'Colour of the disc.' },
    { name: 'spring', type: 'number', default: '0.2', description: 'Follow spring, 0–1. Higher = snappier.' },
  ],
  controls: [
    { type: 'range', prop: 'size', label: 'Size (px)', min: 10, max: 80, step: 2, default: 32 },
    { type: 'range', prop: 'hoverSize', label: 'Hover size (px)', min: 20, max: 120, step: 4, default: 60 },
    { type: 'select', prop: 'blendMode', label: 'Blend mode', options: ['difference', 'exclusion', 'screen', 'overlay', 'multiply'], default: 'difference' },
    { type: 'range', prop: 'spring', label: 'Spring', min: 0.05, max: 0.6, step: 0.05, default: 0.2 },
    { type: 'color', prop: 'color', label: 'Disc colour', default: '#fff' },
  ],
  presets: [
    { name: 'Default', values: {} },
    { name: 'Overlay', values: { blendMode: 'overlay', color: '#67e8f9', size: 48 } },
    { name: 'Exclusion', values: { blendMode: 'exclusion', size: 40, hoverSize: 80 } },
    { name: 'Tight', values: { size: 20, hoverSize: 40, spring: 0.4 } },
  ],
  snippet: { children: '<p>Your content</p>' },
  usage: `import { BlendCursor } from '@/components/ui/blend-cursor'

export function Example() {
  return (
    <BlendCursor className="min-h-screen bg-neutral-950 text-white">
      <a href="#">Hover me</a>
    </BlendCursor>
  )
}`,
  related: ['trail-cursor', 'crosshair-cursor', 'cursor-spotlight'],
}
