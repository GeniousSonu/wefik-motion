import type { ComponentMeta } from '../types'

export const splitMenuButton: ComponentMeta = {
  name: 'split-menu-button',
  title: 'Split Menu Button',
  description: 'A primary action button joined to a chevron that opens a dropdown of alternative actions, with full arrow-key menu navigation.',
  category: 'buttons',
  addedIn: '0.4.0',
  tags: ['split button', 'dropdown button', 'menu button', 'action menu', 'button group', 'kebab button'],
  about: {
    use: 'Use it when there is a clear primary action but a small set of meaningful alternatives, Save vs Save as draft vs Save and publish. Keep the option list to five items or fewer; for more, a full combobox or a separate dropdown is more appropriate. The primary button and the chevron both need distinct, visible focus rings since they are separate tab stops.',
    how: 'Two buttons share one visual container, divided by a thin vertical line. The chevron button opens a floating menu with role="menu" and menuitem children. Arrow keys move focus between items; Escape and outside-clicks close. The menu animates in with a small opacity-and-translate keyframe. The menu is portalled to the wrapper, not the document body, so stacking context is local.',
  },
  dependencies: [],
  registryDependencies: ['utils'],
  files: [{ path: 'registry/ui/split-menu-button.tsx', type: 'registry:ui' }],
  props: [
    { name: 'children', type: 'string', description: 'Label for the primary action button.' },
    { name: 'options', type: 'SplitMenuOption[]', description: 'Alternative actions in the dropdown. Each has label and onClick.' },
    { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", description: 'Overall size.' },
    { name: 'disabled', type: 'boolean', default: 'false', description: 'Disables both the button and the toggle.' },
  ],
  controls: [
    { type: 'select', prop: 'size', label: 'Size', options: ['sm', 'md', 'lg'], default: 'md' },
    { type: 'boolean', prop: 'disabled', label: 'Disabled', default: false },
  ],
  snippet: {
    attributes: `options={[
  { label: 'Save as draft', onClick: () => {} },
  { label: 'Schedule', onClick: () => {} },
  { label: 'Publish now', onClick: () => {} },
]}`,
  },
  usage: `'use client'

import { SplitMenuButton } from '@/components/ui/split-menu-button'

export function Example() {
  return (
    <SplitMenuButton
      onClick={() => console.log('save')}
      options={[
        { label: 'Save as draft', onClick: () => console.log('draft') },
        { label: 'Schedule', onClick: () => console.log('schedule') },
        { label: 'Publish now', onClick: () => console.log('publish') },
      ]}
    >
      Save changes
    </SplitMenuButton>
  )
}`,
  related: ['share-button', 'status-button', 'hold-button'],
}
