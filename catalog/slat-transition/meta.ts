import type { ComponentMeta } from '../types'

export const slatTransition: ComponentMeta = {
  name: 'slat-transition',
  title: 'Slat Transition',
  description: 'Venetian blinds that close to cover a view swap, then open to reveal the new content.',
  category: 'transitions',
  addedIn: '0.4.0',
  tags: ['slat transition', 'blind transition', 'venetian blinds', 'shutter transition', 'panel reveal', 'cover reveal'],
  about: {
    use: 'Use where the blinds metaphor fits the brand or aesthetic. Horizontal slats are more formal (venetian blinds), vertical slats feel more cinematic (a projection screen opening). Keep the slat count moderate - four to twelve reads clearly, more and the effect becomes noise.',
    how: 'Each slat animates scaleY (or scaleX) from 0 to 1 with a stagger, then back. The transform origin swaps between close and open phases so the slats close top-to-bottom and open bottom-to-top (or left-to-right / right-to-left). Reduced motion skips the animation.',
  },
  dependencies: [],
  registryDependencies: ['utils', 'wasp'],
  files: [{ path: 'registry/ui/slat-transition.tsx', type: 'registry:ui' }],
  props: [
    { name: 'view', type: 'string | number', description: 'Key of the currently visible view.' },
    { name: 'count', type: 'number', default: '6', description: 'Number of slats.' },
    { name: 'color', type: 'string', default: "'#171717'", description: 'Colour of the slats.' },
    { name: 'direction', type: "'horizontal' | 'vertical'", default: "'horizontal'", description: 'Whether the slats lie across, like a blind, or stand upright.' },
    { name: 'duration', type: 'number', default: '0.35', description: 'Duration in seconds.' },
    { name: 'maxDelay', type: 'number', default: '0.25', description: 'Seconds between the first slat and the last.' },
  ],
  controls: [
    { type: 'range', prop: 'count', label: 'Slats', min: 3, max: 20, step: 1, default: 6 },
    { type: 'range', prop: 'duration', label: 'Duration (s)', min: 0.1, max: 0.7, step: 0.05, default: 0.35 },
    { type: 'select', prop: 'direction', label: 'Direction', options: ['horizontal', 'vertical'], default: 'horizontal' },
  ],
  usage: `'use client'

import { useState } from 'react'
import { SlatTransition, SlatView } from '@/components/ui/slat-transition'

export function Example() {
  const [view, setView] = useState('a')
  return (
    <SlatTransition view={view} className="h-64">
      <SlatView viewKey="a"><div className="p-8">View A</div></SlatView>
      <SlatView viewKey="b"><div className="p-8">View B</div></SlatView>
    </SlatTransition>
  )
}`,
  related: ['curtain-transition', 'pixel-transition', 'view-switch'],
}
