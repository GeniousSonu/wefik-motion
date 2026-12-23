import type { ComponentMeta } from '../types'

export const shareButton: ComponentMeta = {
  name: 'share-button',
  title: 'Share Button',
  description: 'A share button that opens into a row of places to send the link, with copy always at the end.',
  category: 'buttons',
  addedIn: '0.4.0',
  tags: ['social share', 'web share api', 'copy link', 'share menu', 'share sheet'],
  about: {
    use: 'For articles, products and results that people pass on. It covers the common routes without a script from any of the services. Offer the two or three that your readers use rather than all of them. On phones the last button opens the system’s own sheet, which already knows every app they have.',
    how: 'Every place is an ordinary link built from your address and text, so nothing loads and nobody is tracked until it is pressed. WASP springs the row open. Focus moves into it, Escape closes it and gives focus back, and copying is confirmed on screen and out loud. The marks are plain line icons, not official logos. The system sheet button only appears where the browser has one.',
  },
  dependencies: [],
  registryDependencies: ['utils', 'use-wasp', 'wasp'],
  files: [{ path: 'registry/ui/share-button.tsx', type: 'registry:ui' }],
  props: [
    { name: 'url', type: 'string', description: 'What is shared. The page it is on when left out.' },
    { name: 'text', type: 'string', default: '\'\'', description: 'A line to go with the link.' },
    { name: 'label', type: 'string', default: '\'Share\'', description: 'Label of the button.' },
    { name: 'targets', type: '(\'email\' | \'message\' | \'x\' | \'linkedin\')[]', description: 'Which places are offered. Copy link is always there.' },
    { name: 'size', type: '\'sm\' | \'md\' | \'lg\'', default: '\'md\'', description: 'Size of the button.' },
  ],
  controls: [
    { type: 'text', prop: 'label', label: 'Label', default: 'Share' },
    { type: 'text', prop: 'text', label: 'Text to send', default: '' },
    { type: 'select', prop: 'offer', label: 'Places', options: ['all', 'email and message', 'copy only'], default: 'all', demoOnly: true },
    { type: 'select', prop: 'size', label: 'Size', options: ['sm', 'md', 'lg'], default: 'md' },
  ],
  usage: `import { ShareButton } from '@/components/ui/share-button'

export function Example() {
  return <ShareButton url="https://example.com/story" text="Worth ten minutes" />
}`,
  related: ['copy-action', 'split-menu-button', 'orbit-menu'],
}
