import type { ComponentMeta } from '../types'

export const swipeRow: ComponentMeta = {
  name: 'swipe-row',
  title: 'Swipe Row',
  description: 'A list row that swipes left on touch to reveal action buttons, with keyboard-accessible fallback buttons always visible.',
  category: 'micro',
  addedIn: '0.4.0',
  tags: ['swipe', 'list row', 'delete', 'archive', 'actions', 'touch', 'gesture'],
  about: {
    use: 'Common in mobile-style lists: email, tasks, messages. The swipe gesture is a touch-only affordance, so the same actions appear as small buttons on mouse and keyboard. Never hide destructive actions behind swipe only ; the fallback buttons guarantee access for everyone.',
    how: 'Touch events move the row via `transform: translateX()` and reveal action buttons positioned behind it. When the drag passes half the action width, it snaps to revealed; below that it snaps back. The fallback buttons are plain buttons in the DOM flow, always reachable by keyboard. Reduced motion stops the spring snap.',
  },
  dependencies: [],
  registryDependencies: ['utils'],
  files: [{ path: 'registry/ui/swipe-row.tsx', type: 'registry:ui' }],
  props: [
    { name: 'children', type: 'React.ReactNode', description: 'Main row content.' },
    { name: 'actions', type: 'SwipeAction[]', description: 'Actions revealed by swipe. Each has label, icon, background, color, and onClick.' },
  ],
  controls: [],
  usage: `'use client'

import { SwipeRow } from '@/components/ui/swipe-row'

export function Example() {
  return (
    <SwipeRow
      actions={[
        { label: 'Archive', background: '#374151', color: '#fff', onClick: () => alert('archived') },
        { label: 'Delete', background: '#ef4444', color: '#fff', onClick: () => alert('deleted') },
      ]}
    >
      <div>
        <p className="font-medium">Project proposal.pdf</p>
        <p className="text-sm text-neutral-500">Shared 2 hours ago</p>
      </div>
    </SwipeRow>
  )
}`,
  related: ['drag-list', 'smooth-accordion', 'upload-zone'],
}
