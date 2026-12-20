import type { ComponentMeta } from '../types'

export const glassCard: ComponentMeta = {
  name: 'glass-card',
  title: 'Glass Card',
  description: 'A panel of liquid glass whose thick rim bends what is behind it and splits it into colour, with a glint that follows the pointer round the edge.',
  category: 'liquid-glass',
  fill: true,
  addedIn: '0.2.0',
  dependencies: [],
  registryDependencies: ['utils', 'glass-surface'],
  files: [{ path: 'registry/ui/glass-card.tsx', type: 'registry:ui' }],
  props: [
    { name: 'children', type: 'ReactNode', description: 'Card content.' },
    { name: 'header', type: 'ReactNode', description: 'Shown above the content.' },
    { name: 'padded', type: 'boolean', default: 'true', description: 'Padding inside the card.' },
    { name: 'radius', type: 'number', default: '24', description: 'Corner radius in pixels.' },
    { name: 'refract', type: 'boolean', default: 'true', description: 'Bend what is behind the rim, where the browser allows. Cards wider than 420 pixels stay frosted.' },
    { name: 'frost', type: 'number', default: '12', description: 'Blur through the lens, in pixels, so text on the card stays readable.' },
    { name: 'dispersion', type: 'number', default: '0.14', description: 'How far apart red and blue bend at the rim, from 0 (no colour fringe) to about 0.3.' },
    { name: 'theme', type: "'auto' | 'light' | 'dark'", default: "'auto'", description: "The glass colours: follow the page's theme, or stay light or dark." },
  ],
  controls: [
    { type: 'select', prop: 'theme', label: 'Theme', options: ['auto', 'light', 'dark'], default: 'auto' },
    { type: 'boolean', prop: 'refract', label: 'Lens', default: true },
    { type: 'range', prop: 'frost', label: 'Frost', min: 0, max: 24, step: 1, default: 12 },
    { type: 'range', prop: 'dispersion', label: 'Colour fringe', min: 0, max: 0.3, step: 0.01, default: 0.14 },
    { type: 'boolean', prop: 'padded', label: 'Padding', default: true },
    { type: 'range', prop: 'radius', label: 'Radius', min: 8, max: 40, step: 1, default: 24 },
  ],
  snippet: { children: '<p>Brightness</p>' },
  usage: `import { GlassCard } from '@/components/ui/glass-card'

export function Example() {
  return (
    <GlassCard header="Display">
      <p>Brightness</p>
    </GlassCard>
  )
}`,
  related: ['glass-dock', 'floating-icons-card'],
}
