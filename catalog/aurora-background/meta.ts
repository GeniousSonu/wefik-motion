import type { ComponentMeta } from '../types'

export const auroraBackground: ComponentMeta = {
  name: 'aurora-background',
  title: 'Aurora Background',
  description: 'Slow bands of colour drifting behind your content, in CSS only.',
  category: 'backgrounds',
  addedIn: '0.1.0',
  dependencies: [],
  registryDependencies: ['utils', 'use-motion-safe'],
  files: [{ path: 'registry/ui/aurora-background.tsx', type: 'registry:ui' }],
  css: {
    '@keyframes wefik-aurora': {
      '0%, 100%': { transform: 'translate(0, 0) scale(1)' },
      '50%': { transform: 'translate(6%, -4%) scale(1.15)' },
    },
  },
  props: [
    { name: 'children', type: 'ReactNode', description: 'Content above the colour.' },
    { name: 'colors', type: 'string[]', description: 'Any CSS colours.' },
    { name: 'speed', type: 'number', default: '1', description: '0 stops the movement.' },
    { name: 'intensity', type: 'number', default: '0.6', description: '0 to 1.' },
  ],
  controls: [
    { type: 'range', prop: 'speed', label: 'Speed', min: 0, max: 4, step: 0.25, default: 1 },
    { type: 'range', prop: 'intensity', label: 'Intensity', min: 0.1, max: 1, step: 0.05, default: 0.6 },
  ],
  snippet: { children: '<h1>Northern lights</h1>' },
  usage: `import { AuroraBackground } from '@/components/ui/aurora-background'

export function Example() {
  return (
    <AuroraBackground className="grid min-h-96 place-items-center">
      <h1>Northern lights</h1>
    </AuroraBackground>
  )
}`,
  related: ['cursor-spotlight'],
}
