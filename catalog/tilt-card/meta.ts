import type { ComponentMeta } from '../types'

export const tiltCard: ComponentMeta = {
  name: 'tilt-card',
  title: '3D Tilt Card',
  description: 'A card that leans in three dimensions towards the pointer, with an optional glare.',
  category: 'cards',
  addedIn: '0.1.0',
  dependencies: [],
  registryDependencies: ['utils', 'use-fine-pointer', 'use-motion-safe'],
  files: [{ path: 'registry/ui/tilt-card.tsx', type: 'registry:ui' }],
  props: [
    { name: 'children', type: 'ReactNode', description: 'Card content.' },
    { name: 'maxTilt', type: 'number', default: '10', description: 'Largest angle in degrees.' },
    { name: 'scale', type: 'number', default: '1.02', description: 'Size while hovered.' },
    { name: 'glare', type: 'boolean', default: 'true', description: 'A highlight that follows the pointer.' },
  ],
  controls: [
    { type: 'range', prop: 'maxTilt', label: 'Max tilt', min: 0, max: 25, step: 1, default: 10 },
    { type: 'range', prop: 'scale', label: 'Scale', min: 1, max: 1.1, step: 0.01, default: 1.02 },
    { type: 'boolean', prop: 'glare', label: 'Glare', default: true },
  ],
  snippet: { children: '<h3>Wefik Motion</h3>' },
  usage: `import { TiltCard } from '@/components/ui/tilt-card'

export function Example() {
  return (
    <TiltCard className="bg-neutral-900 p-8 text-white">
      <h3>Wefik Motion</h3>
    </TiltCard>
  )
}`,
  related: ['cursor-spotlight'],
}
