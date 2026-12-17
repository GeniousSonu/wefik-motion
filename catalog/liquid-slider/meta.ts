import type { ComponentMeta } from '../types'

export const liquidSlider: ComponentMeta = {
  name: 'liquid-slider',
  title: 'Liquid Fill',
  description: 'A slider filled with liquid: its edge is a blob on a loose spring, so fast moves stretch it and a stop makes it wobble.',
  category: 'inputs',
  group: 'Range',
  addedIn: '0.3.0',
  dependencies: ['motion'],
  registryDependencies: ['utils', 'use-motion-safe', 'use-range'],
  files: [{ path: 'registry/ui/liquid-slider.tsx', type: 'registry:ui' }],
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
  snippet: { attributes: 'aria-label="Volume"' },
  usage: `'use client'

import { useState } from 'react'
import { LiquidSlider } from '@/components/ui/liquid-slider'

export function Example() {
  const [value, setValue] = useState(40)
  return <LiquidSlider aria-label="Volume" value={value} onValueChange={setValue} />
}`,
  related: ['elastic-slider', 'glass-slider'],
}
