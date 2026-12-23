import type { ComponentMeta } from '../types'

export const statusButton: ComponentMeta = {
  name: 'status-button',
  title: 'Status Button',
  description: 'A button that follows a promise: it waits, then shows success or failure, changing width to fit.',
  category: 'buttons',
  addedIn: '0.4.0',
  tags: ['loading button', 'submit button', 'async button', 'success state', 'save button'],
  about: {
    use: 'For anything that saves, sends or pays. The answer appears where the person is already looking, so a small action needs no toast. Pass it a function that returns a promise, or set the state yourself when it comes from a form library. If failure needs explaining, show that text beside the form, since a button only has room for a few words.',
    how: 'The new label is measured and the button’s width eased to it, while an icon draws itself in SVG. During the wait it is marked busy and ignores further presses, but keeps keyboard focus, which a disabled button would lose. Each result is announced politely. Timers are cleared if it leaves the page. With reduced motion the label just changes.',
  },
  dependencies: [],
  registryDependencies: ['utils'],
  files: [{ path: 'registry/ui/status-button.tsx', type: 'registry:ui' }],
  props: [
    { name: 'action', type: '() => Promise<unknown>', description: 'Runs on click. The button follows the promise.' },
    { name: 'status', type: '\'idle\' | \'loading\' | \'success\' | \'error\'', description: 'Sets the state from outside instead.' },
    { name: 'label', type: 'string', default: '\'Save\'', description: 'Label at rest.' },
    { name: 'loadingLabel', type: 'string', default: '\'Saving\'', description: 'Label while it waits.' },
    { name: 'successLabel', type: 'string', default: '\'Saved\'', description: 'Label when it worked.' },
    { name: 'errorLabel', type: 'string', default: '\'Try again\'', description: 'Label when it did not.' },
    { name: 'resetAfter', type: 'number', default: '2000', description: 'Milliseconds the result is shown.' },
    { name: 'size', type: '\'sm\' | \'md\' | \'lg\'', default: '\'md\'', description: 'Size of the button.' },
  ],
  controls: [
    { type: 'text', prop: 'label', label: 'Label', default: 'Save' },
    { type: 'text', prop: 'loadingLabel', label: 'While waiting', default: 'Saving' },
    { type: 'text', prop: 'successLabel', label: 'On success', default: 'Saved' },
    { type: 'text', prop: 'errorLabel', label: 'On failure', default: 'Try again' },
    { type: 'select', prop: 'outcome', label: 'Outcome', options: ['success', 'error'], default: 'success', demoOnly: true },
    { type: 'range', prop: 'resetAfter', label: 'Shown for (ms)', min: 500, max: 6000, step: 100, default: 2000 },
    { type: 'select', prop: 'size', label: 'Size', options: ['sm', 'md', 'lg'], default: 'md' },
  ],
  usage: `'use client'

import { StatusButton } from '@/components/ui/status-button'

export function Example() {
  return (
    <StatusButton
      label="Save changes"
      action={async () => {
        const response = await fetch('/api/save', { method: 'POST' })
        if (!response.ok) throw new Error('Not saved')
      }}
    />
  )
}`,
  related: ['hold-button', 'copy-action', 'confetti-tick'],
}
