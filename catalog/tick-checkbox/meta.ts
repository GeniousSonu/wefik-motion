import type { ComponentMeta } from '../types'

export const tickCheckbox: ComponentMeta = {
  name: 'tick-checkbox',
  title: 'Tick Checkbox',
  description: 'A checkbox whose tick draws itself on check, with an indeterminate dash for partially-selected states.',
  category: 'micro',
  addedIn: '0.4.0',
  tags: ['checkbox', 'toggle', 'form', 'tick', 'indeterminate', 'selection', 'input'],
  about: {
    use: 'Use this wherever you need a checkbox that feels a notch above a browser default. It suits list selection, settings forms, and tree nodes where indeterminate state matters. Skip it when a plain native checkbox is enough ; the extra markup is not free.',
    how: 'A hidden native input sits under a styled SVG box. The tick is a polyline whose stroke-dashoffset animates to 0 on check; the dash follows the same pattern for indeterminate. CSS :has() ties visual state to the real input, so no JS is needed to toggle classes. Reduced motion cuts all transitions.',
  },
  dependencies: [],
  registryDependencies: ['utils'],
  files: [{ path: 'registry/ui/tick-checkbox.tsx', type: 'registry:ui' }],
  props: [
    { name: 'label', type: 'React.ReactNode', description: 'Label shown beside the checkbox.' },
    { name: 'indeterminate', type: 'boolean', default: 'false', description: 'Shows a dash instead of a tick, for partially-selected parent nodes.' },
    { name: 'wrapperClassName', type: 'string', description: 'Classes on the outer label wrapper.' },
  ],
  controls: [
    { type: 'text', prop: 'label', label: 'Label', default: 'Accept terms and conditions' },
    { type: 'boolean', prop: 'indeterminate', label: 'Indeterminate', default: false },
    { type: 'boolean', prop: 'defaultChecked', label: 'Checked', default: false, demoOnly: true },
    { type: 'boolean', prop: 'disabled', label: 'Disabled', default: false, demoOnly: true },
  ],
  usage: `'use client'
import { useState } from 'react'
import { TickCheckbox } from '@/components/ui/tick-checkbox'

export function Example() {
  const [checked, setChecked] = useState(false)
  return (
    <TickCheckbox
      label="Subscribe to updates"
      checked={checked}
      onChange={(e) => setChecked(e.target.checked)}
    />
  )
}`,
  related: ['day-night-switch', 'glass-switch', 'float-label-input'],
}
