import type { ComponentMeta } from '../types'

export const glassCard: ComponentMeta = {
  name: 'glass-card',
  title: 'Glass Card',
  description: 'A frosted glass panel with a bright curved rim, for grouping controls in app UI.',
  category: 'liquid-glass',
  addedIn: '0.2.0',
  dependencies: [],
  registryDependencies: ['utils', 'glass-surface'],
  files: [{ path: 'registry/ui/glass-card.tsx', type: 'registry:ui' }],
  props: [
    { name: 'children', type: 'ReactNode', description: 'Card content.' },
    { name: 'header', type: 'ReactNode', description: 'Shown above the content.' },
    { name: 'padded', type: 'boolean', default: 'true', description: 'Padding inside the card.' },
    { name: 'radius', type: 'number', default: '24', description: 'Corner radius in pixels.' },
    { name: 'theme', type: "'auto' | 'light' | 'dark'", default: "'auto'", description: "The glass colours: follow the page's theme, or stay light or dark." },
  ],
  controls: [
    { type: 'select', prop: 'theme', label: 'Theme', options: ['auto', 'light', 'dark'], default: 'auto' },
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
