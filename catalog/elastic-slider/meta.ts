import type { ComponentMeta } from '../types'

export const elasticSlider: ComponentMeta = {
  name: 'elastic-slider',
  title: 'Elastic',
  description: 'A slider whose line is a rubber band: drag up or down as you slide and it stretches toward the pointer, then snaps back with a wobble.',
  category: 'inputs',
  group: 'Range',
  addedIn: '0.3.0',
  dependencies: ['motion'],
  registryDependencies: ['utils', 'use-motion-safe', 'use-range', 'range'],
  files: [{ path: 'registry/ui/elastic-slider.tsx', type: 'registry:ui' }],
  props: [
    { name: 'min', type: 'number', default: '0', description: 'Smallest value.' },
    { name: 'max', type: 'number', default: '100', description: 'Largest value.' },
    { name: 'step', type: 'number', default: '1', description: 'Size of each step.' },
    { name: 'value', type: 'number', description: 'Controlled value. Pair it with onValueChange.' },
    { name: 'defaultValue', type: 'number', description: 'Starting value when uncontrolled. Defaults to the middle.' },
    { name: 'onValueChange', type: '(value: number) => void', description: 'Called with the new value as it changes.' },
    { name: 'disabled', type: 'boolean', default: 'false', description: 'Blocks input and dims the slider.' },
    { name: 'name', type: 'string', description: 'Adds a hidden input, so the slider posts with a form.' },
  ],
  controls: [
    { type: 'range', prop: 'min', label: 'Min', min: 0, max: 50, step: 5, default: 0 },
    { type: 'range', prop: 'max', label: 'Max', min: 60, max: 200, step: 10, default: 100 },
    { type: 'range', prop: 'step', label: 'Step', min: 1, max: 20, step: 1, default: 1 },
    { type: 'boolean', prop: 'disabled', label: 'Disabled', default: false },
  ],
  snippet: { attributes: 'aria-label="Brightness"' },
  usage: `'use client'

import { useState } from 'react'
import { ElasticSlider } from '@/components/ui/elastic-slider'

export function Example() {
  const [value, setValue] = useState(40)
  return <ElasticSlider aria-label="Brightness" value={value} onValueChange={setValue} />
}`,
  related: ['liquid-slider', 'glass-slider'],
}
