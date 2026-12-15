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
    { name: 'blur', type: 'number', default: '64', description: 'Softness of the glow in pixels.' },
  ],
  controls: [
    { type: 'range', prop: 'speed', label: 'Speed', min: 0, max: 4, step: 0.25, default: 1 },
    { type: 'range', prop: 'intensity', label: 'Intensity', min: 0.1, max: 1, step: 0.05, default: 0.6 },
    { type: 'range', prop: 'blur', label: 'Blur', min: 0, max: 120, step: 4, default: 64 },
    { type: 'color', prop: 'color1', label: 'Colour 1', default: '#a3e635', demoOnly: true },
    { type: 'color', prop: 'color2', label: 'Colour 2', default: '#22d3ee', demoOnly: true },
    { type: 'color', prop: 'color3', label: 'Colour 3', default: '#3f5c10', demoOnly: true },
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
