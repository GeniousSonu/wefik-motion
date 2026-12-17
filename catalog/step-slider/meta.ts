import type { ComponentMeta } from '../types'

export const stepSlider: ComponentMeta = {
  name: 'step-slider',
  title: 'Stepped Glass',
  description: 'A stepped slider on a dotted track: a pane of glass for the fill, a bead for the thumb, and a step name that rolls above it as you drag.',
  category: 'inputs',
  group: 'Range',
  addedIn: '0.3.0',
  dependencies: ['motion'],
  registryDependencies: ['utils', 'use-motion-safe', 'use-range'],
  files: [{ path: 'registry/ui/step-slider.tsx', type: 'registry:ui' }],
  props: [
    { name: 'steps', type: 'string[]', default: "['Low', 'Medium', 'High']", description: 'One name per step, left to right. At least two.' },
    { name: 'value', type: 'number', description: 'The step, counting from 0. Pair it with onValueChange.' },
    { name: 'defaultValue', type: 'number', description: 'Starting step when uncontrolled. Defaults to the middle one.' },
    { name: 'onValueChange', type: '(index: number, name: string) => void', description: 'Called with the step and its name as it changes.' },
    { name: 'showEnds', type: 'boolean', default: 'true', description: 'Caption the two ends while the slider is at rest.' },
    { name: 'disabled', type: 'boolean', default: 'false', description: 'Blocks input and dims the slider.' },
    { name: 'name', type: 'string', description: 'Adds a hidden input holding the step, so it posts with a form.' },
  ],
  controls: [
    { type: 'select', prop: 'names', label: 'Steps', options: ['Low, Medium, High', 'Quiet, Normal, Loud, Max', 'Draft, Good, Better, Best, Ultra', '1x, 2x, 3x, 4x, 5x, 6x'], default: 'Low, Medium, High', demoOnly: true },
    { type: 'boolean', prop: 'showEnds', label: 'End captions', default: true },
    { type: 'boolean', prop: 'disabled', label: 'Disabled', default: false },
  ],
  snippet: { attributes: `aria-label="Quality" steps={['Low', 'Medium', 'High']}` },
  usage: `'use client'

import { useState } from 'react'
import { StepSlider } from '@/components/ui/step-slider'

export function Example() {
  const [step, setStep] = useState(1)
  return <StepSlider aria-label="Quality" steps={['Low', 'Medium', 'High']} value={step} onValueChange={setStep} />
}`,
  related: ['dual-range', 'waveform-slider'],
}
