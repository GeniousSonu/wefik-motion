import type { ComponentMeta } from '../types'

export const expandingTextarea: ComponentMeta = {
  name: 'expanding-textarea',
  title: 'Expanding Textarea',
  description: 'A textarea that grows with its content ; no scrollbar until it hits the max height ; using a CSS grid trick, no JavaScript resize loop.',
  category: 'inputs',
  addedIn: '0.4.0',
  tags: ['textarea', 'auto-resize', 'expanding', 'grow', 'input', 'form', 'chat'],
  about: {
    use: 'For messages, comments and notes, where people write one line or ten and should never have to scroll inside a small box. Set minRows to suggest how much you expect and maxRows to stop it taking over the page. For a single line, use a normal input.',
    how: 'The textarea shares one grid cell with an invisible copy of its own text, and the cell is as tall as the copy. The browser does the measuring, so no script reads or sets a height. The copy is refreshed whenever the text changes, by typing or from your code.',
  },
  dependencies: [],
  registryDependencies: ['utils'],
  files: [{ path: 'registry/ui/expanding-textarea.tsx', type: 'registry:ui' }],
  props: [
    { name: 'minRows', type: 'number', default: '2', description: 'Minimum visible rows.' },
    { name: 'maxRows', type: 'number', default: '10', description: 'Maximum rows before scrolling.' },
  ],
  controls: [
    { type: 'range', prop: 'minRows', label: 'Min rows', min: 1, max: 6, step: 1, default: 2 },
    { type: 'range', prop: 'maxRows', label: 'Max rows', min: 3, max: 20, step: 1, default: 10 },
  ],
  usage: `'use client'
import { ExpandingTextarea } from '@/components/ui/expanding-textarea'

export function Example() {
  return (
    <ExpandingTextarea
      placeholder="Type your message…"
      minRows={2}
      maxRows={8}
      name="message"
    />
  )
}`,
  related: ['float-label-input', 'tag-input'],
}
