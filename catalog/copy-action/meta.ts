import type { ComponentMeta } from '../types'

export const copyAction: ComponentMeta = {
  name: 'copy-action',
  title: 'Copy Action',
  description: 'A copy-to-clipboard button that morphs its icon from a copy glyph to a tick on success, with an aria-live announcement.',
  category: 'buttons',
  addedIn: '0.4.0',
  tags: ['copy to clipboard', 'copy button', 'clipboard', 'code copy', 'tick icon', 'copy link'],
  about: {
    use: 'Use it next to code blocks, API keys, invite links or any short text that the user will need to paste elsewhere. The icon-only variant is good in tight spaces like a table cell or a code header. The screen reader announcement means you do not need separate toast feedback for keyboard users.',
    how: 'Two SVG icons are stacked and swapped with an opacity-and-scale transition. The Navigator Clipboard API is used when available, with a hidden textarea execCommand fallback. A timeout resets the state after resetAfter milliseconds. The aria-live region announces the copied state once without moving focus.',
  },
  dependencies: [],
  registryDependencies: ['utils'],
  files: [{ path: 'registry/ui/copy-action.tsx', type: 'registry:ui' }],
  props: [
    { name: 'text', type: 'string', description: 'The text to copy to the clipboard.' },
    { name: 'label', type: 'string', default: "'Copy'", description: 'Label while idle.' },
    { name: 'copiedLabel', type: 'string', default: "'Copied'", description: 'Label after copying.' },
    { name: 'resetAfter', type: 'number', default: '1800', description: 'Milliseconds to show the copied state.' },
    { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", description: 'Overall size.' },
    { name: 'theme', type: "'outline' | 'ghost' | 'solid'", default: "'outline'", description: 'Visual theme.' },
    { name: 'iconOnly', type: 'boolean', default: 'false', description: 'Show only the icon, no text label.' },
  ],
  controls: [
    { type: 'text', prop: 'text', label: 'Text to copy', default: 'npm install @wefik/motion' },
    { type: 'text', prop: 'label', label: 'Idle label', default: 'Copy' },
    { type: 'text', prop: 'copiedLabel', label: 'Copied label', default: 'Copied' },
    { type: 'range', prop: 'resetAfter', label: 'Reset after (ms)', min: 500, max: 5000, step: 250, default: 1800 },
    { type: 'select', prop: 'size', label: 'Size', options: ['sm', 'md', 'lg'], default: 'md' },
    { type: 'select', prop: 'theme', label: 'Theme', options: ['outline', 'ghost', 'solid'], default: 'outline' },
    { type: 'boolean', prop: 'iconOnly', label: 'Icon only', default: false },
  ],
  usage: `'use client'

import { CopyAction } from '@/components/ui/copy-action'

export function Example() {
  return <CopyAction text="npm install @wefik/motion" />
}`,
  related: ['status-button', 'hold-button', 'like-button'],
}
