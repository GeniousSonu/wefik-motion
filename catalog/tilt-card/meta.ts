import type { ComponentMeta } from '../types'

export const tiltCard: ComponentMeta = {
  name: 'tilt-card',
  title: 'Tilt Card',
  category: 'three-d',
  description: 'A card that tilts toward the pointer, with optional inner depth layers and a moving glare highlight.',
  addedIn: '0.4.0',
  tags: ['3d card', 'parallax card', 'gyro tilt', 'pointer follow', 'glare effect', 'depth layers'],
  about: {
    use: 'Works best as a hero card, a product showcase, or any single card you want to feel tangible. Keep the content concise since the tilt cuts off when the pointer leaves. Avoid stacking many tilt cards in a dense grid: the constant motion competes for attention.',
    how: 'On pointermove, the offset from the card centre is mapped to rotateX and rotateY via CSS perspective. All writes go through element.style so there is no setState per frame. The glare is a radial gradient on a pseudo-element, also updated through CSS custom properties. A spring-like CSS transition smooths the return to flat on pointerleave. On touch it follows a finger drawn sideways, and swiping up or down scrolls the page as always.',
  },
  dependencies: [],
  registryDependencies: ['utils', 'use-motion-safe'],
  files: [{ path: 'registry/ui/tilt-card.tsx', type: 'registry:ui' }],
  props: [
    { name: 'maxTilt', type: 'number', default: '14', description: 'Maximum tilt angle in degrees on each axis.' },
    { name: 'perspective', type: 'number', default: '900', description: 'Perspective distance in px. Smaller values look more dramatic.' },
    { name: 'scale', type: 'number', default: '1.04', description: 'Scale factor while tilted.' },
    { name: 'radius', type: 'number', default: '16', description: 'Corner radius of the card in px.' },
    { name: 'glare', type: 'boolean', default: 'true', description: 'Show the moving glare highlight.' },
    { name: 'glareIntensity', type: 'number', default: '0.22', description: 'Maximum opacity of the glare overlay, 0–1.' },
  ],
  controls: [
    { type: 'range', prop: 'maxTilt', label: 'Max tilt (°)', min: 2, max: 30, step: 1, default: 14 },
    { type: 'range', prop: 'perspective', label: 'Perspective (px)', min: 300, max: 2000, step: 50, default: 900 },
    { type: 'range', prop: 'scale', label: 'Scale', min: 1, max: 1.2, step: 0.01, default: 1.04 },
    { type: 'boolean', prop: 'glare', label: 'Glare', default: true },
    { type: 'range', prop: 'glareIntensity', label: 'Glare intensity', min: 0, max: 0.6, step: 0.02, default: 0.22 },
  ],
  playable: true,
  usage: `'use client'

import { TiltCard } from '@/components/ui/tilt-card'

export function Example() {
  return (
    <TiltCard className="rounded-2xl bg-white p-6 shadow-xl dark:bg-neutral-900" style={{ width: 320, height: 200 }}>
      <h2 className="text-lg font-semibold">Desert, second study</h2>
      <p className="mt-1 text-sm text-neutral-500">Pigment print, 60 by 45 cm</p>
    </TiltCard>
  )
}`,
  related: ['flip-card', 'gpu-pod-card', 'glass-card'],
}
