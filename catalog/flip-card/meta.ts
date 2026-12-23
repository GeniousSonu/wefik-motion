import type { ComponentMeta } from '../types'

export const flipCard: ComponentMeta = {
  name: 'flip-card',
  title: 'Flip Card',
  category: 'three-d',
  description: 'A card with a front and back face that flips on click or Enter, optionally on hover, around either axis.',
  addedIn: '0.4.0',
  tags: ['flashcard', 'reveal', 'flip animation', '3d rotate', 'front back', 'card flip'],
  about: {
    use: 'Flashcards, pricing feature reveals, team member bios and product details all suit a flip card. It works best when both faces carry content of roughly equal weight, and when flipping feels like finding out rather than navigating. If the back face is a whole new page of content, a drawer or modal is more accessible. The flip axis choice is usually visual: use y for a book, x for a page turn.',
    how: 'Two absolutely-positioned faces share the same space, one with backface-visibility hidden. A CSS perspective-based rotateX or rotateY on the inner wrapper swaps them. Click and Enter toggle state; hover-to-flip only fires for fine pointers. Under reduced motion the transition duration is set to zero so the flip is instant rather than removed.',
  },
  dependencies: [],
  registryDependencies: ['utils', 'use-motion-safe'],
  files: [{ path: 'registry/ui/flip-card.tsx', type: 'registry:ui' }],
  props: [
    { name: 'front', type: 'ReactNode', description: 'Content on the front face.' },
    { name: 'back', type: 'ReactNode', description: 'Content on the back face.' },
    { name: 'width', type: 'number', description: 'Width in px. Alternatively set via className.' },
    { name: 'height', type: 'number', description: 'Height in px.' },
    { name: 'radius', type: 'number', default: '12', description: 'Corner radius in px.' },
    { name: 'axis', type: "'x' | 'y'", default: "'y'", description: 'Flip around the vertical (y) or horizontal (x) axis.' },
    { name: 'flipOnHover', type: 'boolean', default: 'false', description: 'Also flip when the pointer enters, for fine-pointer devices.' },
    { name: 'duration', type: 'number', default: '600', description: 'Flip duration in ms.' },
    { name: 'flipped', type: 'boolean', description: 'Controlled flipped state.' },
    { name: 'onFlip', type: '(flipped: boolean) => void', description: 'Called when the card is toggled.' },
  ],
  controls: [
    { type: 'select', prop: 'axis', label: 'Flip axis', options: ['y', 'x'], default: 'y' },
    { type: 'boolean', prop: 'flipOnHover', label: 'Flip on hover', default: false },
    { type: 'range', prop: 'duration', label: 'Duration (ms)', min: 200, max: 1200, step: 50, default: 600 },
    { type: 'range', prop: 'radius', label: 'Radius (px)', min: 0, max: 32, step: 1, default: 12 },
  ],
  playable: true,
  snippet: {
    attributes: 'front={<p className="grid size-full place-items-center bg-neutral-100 text-neutral-900">Front</p>} back={<p className="grid size-full place-items-center bg-neutral-900 text-white">Back</p>}',
  },
  usage: `'use client'

import { FlipCard } from '@/components/ui/flip-card'

export function Example() {
  return (
    <FlipCard
      style={{ width: 260, height: 180 }}
      front={<div className="flex h-full items-center justify-center rounded-xl bg-white p-6 dark:bg-neutral-900 font-semibold">Click to flip</div>}
      back={<div className="flex h-full items-center justify-center rounded-xl bg-indigo-600 p-6 text-white font-semibold">Other side</div>}
    />
  )
}`,
  related: ['tilt-card', 'cube-gallery', 'gpu-pod-card'],
}
