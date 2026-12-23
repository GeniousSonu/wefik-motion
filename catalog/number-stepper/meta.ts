import type { ComponentMeta } from '../types'

export const numberStepper: ComponentMeta = {
  name: 'number-stepper',
  title: 'Number Stepper',
  description: 'A compact −/input/+ control for incrementing or decrementing a number, with hold-to-repeat on the buttons.',
  category: 'inputs',
  addedIn: '0.4.0',
  tags: ['number', 'stepper', 'counter', 'quantity', 'increment', 'input', 'form'],
  about: {
    use: 'Use for quantity selectors, font-size pickers, page number inputs, or any bounded numeric value. The native `<input type="number">` is used so the value participates in form submission. The spin buttons are hidden in favour of the custom +/− buttons.',
    how: 'The − and + buttons fire `setInterval` on `pointerdown` to repeat while held. `pointerup` and `pointerleave` both stop the interval. Clamping respects `min`/`max`. `onPointerDown` is preferred over `onMouseDown` so it also fires on touch.',
  },
  dependencies: [],
  registryDependencies: ['utils', 'rolling-number'],
  files: [{ path: 'registry/ui/number-stepper.tsx', type: 'registry:ui' }],
  props: [
    { name: 'value', type: 'number', description: 'Controlled value.' },
    { name: 'defaultValue', type: 'number', default: '0', description: 'Uncontrolled starting value.' },
    { name: 'onChange', type: '(value: number) => void', description: 'Called on every change.' },
    { name: 'min', type: 'number', description: 'Minimum allowed value.' },
    { name: 'max', type: 'number', description: 'Maximum allowed value.' },
    { name: 'step', type: 'number', default: '1', description: 'Increment/decrement step.' },
    { name: 'disabled', type: 'boolean', default: 'false', description: 'Disable the control.' },
    { name: 'name', type: 'string', description: 'Form field name.' },
    { name: 'label', type: 'string', description: 'Accessible group label.' },
  ],
  controls: [
    { type: 'range', prop: 'defaultValue', label: 'Default value', min: 0, max: 10, step: 1, default: 0 },
  ],
  usage: `'use client'
import { NumberStepper } from '@/components/ui/number-stepper'

export function Example() {
  return <NumberStepper defaultValue={1} min={1} max={99} label="Quantity" name="qty" />
}`,
  related: ['segmented-control', 'tag-input'],
}
