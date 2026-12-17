import type { ComponentMeta } from '../types'

export const levelSlider: ComponentMeta = {
  name: 'level-slider',
  title: 'Vertical Level',
  description: 'A tall level meter you drag up and down: lights fill from the bottom, lime through amber, and a bubble beside the handle reads the level.',
  category: 'inputs',
  group: 'Range',
  addedIn: '0.3.0',
  dependencies: ['motion'],
  registryDependencies: ['utils', 'use-range'],
  files: [{ path: 'registry/ui/level-slider.tsx', type: 'registry:ui' }],
  props: [
    { name: 'min', type: 'number', default: '0', description: 'Smallest value.' },
    { name: 'max', type: 'number', default: '100', description: 'Largest value.' },
    { name: 'step', type: 'number', default: '1', description: 'Size of each step.' },
    { name: 'value', type: 'number', description: 'Controlled value. Pair it with onValueChange.' },
    { name: 'defaultValue', type: 'number', description: 'Starting value when uncontrolled. Defaults to the middle.' },
    { name: 'onValueChange', type: '(value: number) => void', description: 'Called with the new value as it changes.' },
    { name: 'disabled', type: 'boolean', default: 'false', description: 'Blocks input and dims the slider.' },
    { name: 'name', type: 'string', description: 'Adds a hidden input, so the slider posts with a form.' },
    { name: 'segments', type: 'number', default: '24', description: 'How many lights the meter has.' },
    { name: 'unit', type: 'string', description: 'Shown after the number in the bubble. Nothing by default.' },
  ],
  controls: [
    { type: 'range', prop: 'segments', label: 'Segments', min: 8, max: 40, step: 1, default: 24 },
    { type: 'text', prop: 'unit', label: 'Unit', default: '%' },
    { type: 'boolean', prop: 'disabled', label: 'Disabled', default: false },
  ],
  snippet: { attributes: 'aria-label="Level"' },
  usage: `'use client'

import { useState } from 'react'
import { LevelSlider } from '@/components/ui/level-slider'

export function Example() {
  const [value, setValue] = useState(40)
  return <LevelSlider aria-label="Level" value={value} onValueChange={setValue} unit="%" />
}`,
  related: ['dial-slider', 'liquid-slider'],
}
