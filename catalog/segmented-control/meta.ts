import type { ComponentMeta } from '../types'

export const segmentedControl: ComponentMeta = {
  name: 'segmented-control',
  title: 'Segmented Control',
  description: 'A button group with a sliding pill indicator that moves between segments, used for switching views or modes.',
  category: 'inputs',
  addedIn: '0.4.0',
  tags: ['segmented control', 'tabs', 'toggle', 'button group', 'switch', 'mode', 'view toggle'],
  about: {
    use: 'Use for 2–5 mutually exclusive options that fit in one row: view modes (Grid/List), time ranges (Day/Week/Month), chart types. For more than five options prefer tabs or a select. For independent toggles use checkboxes.',
    how: 'The sliding thumb is an absolutely positioned `<div>` that reads the active button\'s `getBoundingClientRect()` relative to the container and updates `left` and `width` on each selection. The indicator is CSS-transitioned. Hidden `<input type="radio">` elements make the value available to forms. `aria-pressed` on each button communicates state.',
  },
  dependencies: [],
  registryDependencies: ['utils'],
  files: [{ path: 'registry/ui/segmented-control.tsx', type: 'registry:ui' }],
  props: [
    { name: 'segments', type: 'Segment[]', description: '`{ value, label, disabled? }[]`.' },
    { name: 'value', type: 'string', description: 'Controlled active value.' },
    { name: 'defaultValue', type: 'string', description: 'Uncontrolled default.' },
    { name: 'onChange', type: '(value: string) => void', description: 'Called when the user picks a different segment.' },
    { name: 'name', type: 'string', description: 'Form field name for hidden radio group.' },
    { name: 'disabled', type: 'boolean', default: 'false', description: 'Disable all segments.' },
  ],
  controls: [],
  usage: `'use client'
import { useState } from 'react'
import { SegmentedControl } from '@/components/ui/segmented-control'

const VIEWS = [{ value: 'grid', label: 'Grid' }, { value: 'list', label: 'List' }]

export function Example() {
  const [view, setView] = useState('grid')
  return <SegmentedControl segments={VIEWS} value={view} onChange={setView} />
}`,
  related: ['number-stepper', 'tag-input', 'day-night-switch'],
}
