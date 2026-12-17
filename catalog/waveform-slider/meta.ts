import type { ComponentMeta } from '../types'

export const waveformSlider: ComponentMeta = {
  name: 'waveform-slider',
  title: 'Waveform',
  description: 'A waveform you scrub like an audio player: played bars take the accent colour and the bars near your pointer lift.',
  category: 'inputs',
  group: 'Range',
  addedIn: '0.3.0',
  dependencies: [],
  registryDependencies: ['utils', 'use-motion-safe', 'use-range', 'range'],
  files: [{ path: 'registry/ui/waveform-slider.tsx', type: 'registry:ui' }],
  props: [
    { name: 'min', type: 'number', default: '0', description: 'Smallest value.' },
    { name: 'max', type: 'number', default: '100', description: 'Largest value.' },
    { name: 'step', type: 'number', default: '1', description: 'Size of each step.' },
    { name: 'value', type: 'number', description: 'Controlled value. Pair it with onValueChange.' },
    { name: 'defaultValue', type: 'number', description: 'Starting value when uncontrolled. Defaults to the middle.' },
    { name: 'onValueChange', type: '(value: number) => void', description: 'Called with the new value as it changes.' },
    { name: 'disabled', type: 'boolean', default: 'false', description: 'Blocks input and dims the slider.' },
    { name: 'name', type: 'string', description: 'Adds a hidden input, so the slider posts with a form.' },
    { name: 'bars', type: 'number', default: '56', description: 'How many bars the wave has.' },
    { name: 'seed', type: 'number', default: '7', description: 'Changes the shape of the wave.' },
  ],
  controls: [
    { type: 'range', prop: 'bars', label: 'Bars', min: 24, max: 96, step: 2, default: 56 },
    { type: 'range', prop: 'seed', label: 'Wave shape', min: 1, max: 30, step: 1, default: 7 },
    { type: 'boolean', prop: 'disabled', label: 'Disabled', default: false },
  ],
  snippet: { attributes: 'aria-label="Seek"' },
  usage: `'use client'

import { useState } from 'react'
import { WaveformSlider } from '@/components/ui/waveform-slider'

export function Example() {
  const [value, setValue] = useState(40)
  return <WaveformSlider aria-label="Seek" value={value} onValueChange={setValue} />
}`,
  related: ['dual-range', 'elastic-slider'],
}
