import type { ComponentMeta } from '../types'

export const holdButton: ComponentMeta = {
  name: 'hold-button',
  title: 'Hold Button',
  description: 'A button that has to be held down to work, filling up while you decide.',
  category: 'buttons',
  addedIn: '0.4.0',
  tags: ['press and hold', 'long press', 'confirm delete', 'destructive action', 'safety'],
  about: {
    use: 'For the step that cannot be taken back: deleting an account, ending a shift, releasing a payment. Holding costs a second and prevents slips without another dialog to dismiss. Say in the label that it has to be held, because people will tap it first. When the consequences need explaining, use a dialog, and never put this on something done often.',
    how: 'WASP fills a second copy of the label from the left, and that animation is the clock: when it ends, the action runs. Letting go, leaving the button, pressing Tab or cancelling a touch runs it backwards. Space and Enter work the same way, and a repeating key counts once. The result is announced. The filling stays on under reduced motion, since it shows the time left.',
  },
  dependencies: [],
  registryDependencies: ['utils', 'wasp'],
  files: [{ path: 'registry/ui/hold-button.tsx', type: 'registry:ui' }],
  props: [
    { name: 'onConfirm', type: '() => void', description: 'Called once the button has been held for long enough.' },
    { name: 'holdDuration', type: 'number', default: '1200', description: 'Milliseconds it has to be held.' },
    { name: 'label', type: 'string', default: '\'Hold to delete\'', description: 'Label at rest.' },
    { name: 'holdingLabel', type: 'string', default: '\'Keep holding\'', description: 'Label while it is held.' },
    { name: 'confirmedLabel', type: 'string', default: '\'Deleted\'', description: 'Label once it has worked.' },
    { name: 'resetAfter', type: 'number', default: '1800', description: 'Milliseconds the result is shown.' },
    { name: 'theme', type: '\'danger\' | \'neutral\'', default: '\'danger\'', description: 'Colour of the button.' },
    { name: 'size', type: '\'sm\' | \'md\' | \'lg\'', default: '\'md\'', description: 'Size of the button.' },
  ],
  controls: [
    { type: 'text', prop: 'label', label: 'Label', default: 'Hold to delete' },
    { type: 'text', prop: 'holdingLabel', label: 'While held', default: 'Keep holding' },
    { type: 'text', prop: 'confirmedLabel', label: 'When done', default: 'Deleted' },
    { type: 'range', prop: 'holdDuration', label: 'Hold (ms)', min: 300, max: 4000, step: 100, default: 1200 },
    { type: 'select', prop: 'theme', label: 'Style', options: ['danger', 'neutral'], default: 'danger' },
    { type: 'select', prop: 'size', label: 'Size', options: ['sm', 'md', 'lg'], default: 'md' },
  ],
  usage: `'use client'

import { HoldButton } from '@/components/ui/hold-button'

export function Example() {
  return <HoldButton label="Hold to close account" confirmedLabel="Account closed" onConfirm={() => console.log('closed')} />
}`,
  related: ['status-button', 'copy-action', 'split-menu-button'],
}
