import type { ComponentMeta } from '../types'

export const dialSlider: ComponentMeta = {
  name: 'dial-slider',
  title: 'Dial',
  description: 'A rotary knob with a ring of ticks and an arc that shows how far it has turned. Drag round it like a real one.',
  category: 'inputs',
  group: 'Range',
  addedIn: '0.3.0',
  dependencies: ['motion'],
  registryDependencies: ['utils', 'use-range'],
  files: [{ path: 'registry/ui/dial-slider.tsx', type: 'registry:ui' }],
  props: [
    { name: 'min', type: 'number', default: '0', description: 'Smallest value.' },
    { name: 'max', type: 'number', default: '100', description: 'Largest value.' },
    { name: 'step', type: 'number', default: '1', description: 'Size of each step.' },
    { name: 'value', type: 'number', description: 'Controlled value. Pair it with onValueChange.' },
    { name: 'defaultValue', type: 'number', description: 'Starting value when uncontrolled. Defaults to the middle.' },
    { name: 'onValueChange', type: '(value: number) => void', description: 'Called with the new value as it changes.' },
    { name: 'disabled', type: 'boolean', default: 'false', description: 'Blocks input and dims the slider.' },
    { name: 'name', type: 'string', description: 'Adds a hidden input, so the slider posts with a form.' },
    { name: 'size', type: 'number', default: '160', description: 'Width and height, in pixels.' },
    { name: 'unit', type: 'string', description: 'Shown after the number in the middle. Nothing by default.' },
  ],
  controls: [
    { type: 'range', prop: 'min', label: 'Min', min: 0, max: 50, step: 5, default: 0 },
    { type: 'range', prop: 'max', label: 'Max', min: 60, max: 200, step: 10, default: 100 },
    { type: 'range', prop: 'step', label: 'Step', min: 1, max: 20, step: 1, default: 1 },
    { type: 'range', prop: 'size', label: 'Size', min: 100, max: 240, step: 10, default: 160 },
    { type: 'text', prop: 'unit', label: 'Unit', default: '%' },
    { type: 'boolean', prop: 'disabled', label: 'Disabled', default: false },
  ],
  snippet: { attributes: 'aria-label="Gain" unit="%"' },
  usage: `'use client'

import { useState } from 'react'
import { DialSlider } from '@/components/ui/dial-slider'

export function Example() {
  const [value, setValue] = useState(40)
  return <DialSlider aria-label="Gain" value={value} onValueChange={setValue} unit="%" />
}`,
  related: ['level-slider', 'liquid-slider'],
}
