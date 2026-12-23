import type { ComponentMeta } from '../types'

export const dayNightSwitch: ComponentMeta = {
  name: 'day-night-switch',
  title: 'Day / Night Switch',
  description: 'A toggle switch with a small sky scene: sun and rays by day, moon and stars by night.',
  category: 'micro',
  addedIn: '0.4.0',
  tags: ['switch', 'toggle', 'dark mode', 'theme', 'sun moon', 'role switch', 'day night'],
  about: {
    use: 'A memorable alternative to a plain toggle for theme or mode switches. Best when paired with an actual dark-mode change, since the visual metaphor sets a strong expectation. Avoid it for binary settings that have nothing to do with light or time.',
    how: 'Uses role="switch" on a hidden native input, which screen readers announce as a switch with on/off state. The sky background, stars, and sun/moon icon all transition on a checked data attribute. Stars appear in the night sky portion on the left of the thumb. Sun rays animate out. All transitions stop under reduced motion.',
  },
  dependencies: [],
  registryDependencies: ['utils'],
  files: [{ path: 'registry/ui/day-night-switch.tsx', type: 'registry:ui' }],
  props: [
    { name: 'label', type: 'string', default: "'Switch between day and night'", description: 'Accessible label for screen readers.' },
    { name: 'trackClassName', type: 'string', description: 'Classes on the outer track element.' },
    { name: 'checked', type: 'boolean', description: 'Controlled checked state.' },
    { name: 'defaultChecked', type: 'boolean', description: 'Uncontrolled initial state.' },
  ],
  controls: [
    { type: 'boolean', prop: 'defaultChecked', label: 'Night mode', default: false, demoOnly: true },
    { type: 'boolean', prop: 'disabled', label: 'Disabled', default: false, demoOnly: true },
  ],
  usage: `'use client'
import { useState } from 'react'
import { DayNightSwitch } from '@/components/ui/day-night-switch'

export function Example() {
  const [night, setNight] = useState(false)
  return (
    <DayNightSwitch
      checked={night}
      onChange={(e) => setNight(e.target.checked)}
    />
  )
}`,
  related: ['tick-checkbox', 'glass-switch', 'star-rating'],
}
