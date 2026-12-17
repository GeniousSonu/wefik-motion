import type { ComponentMeta } from '../types'

export const dualRange: ComponentMeta = {
  name: 'dual-range',
  title: 'Dual Range',
  description: 'Two thumbs on one track, with a glowing span between them and a bubble over each thumb while you hold it.',
  category: 'inputs',
  group: 'Range',
  addedIn: '0.3.0',
  dependencies: [],
  registryDependencies: ['utils', 'range'],
  files: [{ path: 'registry/ui/dual-range.tsx', type: 'registry:ui' }],
  props: [
    { name: 'min', type: 'number', default: '0', description: 'Smallest value.' },
    { name: 'max', type: 'number', default: '100', description: 'Largest value.' },
    { name: 'step', type: 'number', default: '1', description: 'Size of each step.' },
    { name: 'value', type: '[number, number]', description: 'The low and high ends. Pair it with onValueChange.' },
    { name: 'defaultValue', type: '[number, number]', description: 'Starting ends when uncontrolled. Defaults to the middle half.' },
    { name: 'onValueChange', type: '(value: [number, number]) => void', description: 'Called with both ends as either changes.' },
    { name: 'minGap', type: 'number', default: '0', description: 'The closest the two ends may come.' },
    { name: 'label', type: 'string', default: "'Range'", description: 'What the thumbs are called to a screen reader, as "<label> minimum" and "<label> maximum".' },
    { name: 'unit', type: 'string', description: 'Shown after each number in the bubbles. Nothing by default.' },
    { name: 'disabled', type: 'boolean', default: 'false', description: 'Blocks input and dims the slider.' },
  ],
  controls: [
    { type: 'range', prop: 'min', label: 'Min', min: 0, max: 50, step: 5, default: 0 },
    { type: 'range', prop: 'max', label: 'Max', min: 60, max: 200, step: 10, default: 100 },
    { type: 'range', prop: 'step', label: 'Step', min: 1, max: 20, step: 1, default: 1 },
    { type: 'range', prop: 'minGap', label: 'Min gap', min: 0, max: 30, step: 5, default: 0 },
    { type: 'text', prop: 'unit', label: 'Unit', default: '%' },
    { type: 'boolean', prop: 'disabled', label: 'Disabled', default: false },
  ],
  snippet: { attributes: 'label="Price" unit="$"' },
  usage: `'use client'

import { useState } from 'react'
import { DualRange } from '@/components/ui/dual-range'

export function Example() {
  const [price, setPrice] = useState<[number, number]>([20, 80])
  return <DualRange label="Price" value={price} onValueChange={setPrice} unit="$" />
}`,
  related: ['waveform-slider', 'step-slider'],
}
