import type { ComponentMeta } from '../types'

export const noticeStack: ComponentMeta = {
  name: 'notice-stack',
  title: 'Notice Stack',
  description: 'Collapsed notifications that stack into a compact pile and fan out on hover, focus, or tap.',
  category: 'cards',
  addedIn: '0.4.0',
  tags: ['notifications', 'stacked cards', 'collapsed alerts', 'toast stack', 'notification stack', 'grouped notices'],
  about: {
    use: 'Use it to show a few pending alerts without overwhelming the page, such as an inbox badge, a bundle of system events, or a queue of action items. It is not a live toast system ; for items that arrive asynchronously use a proper toast queue. It suits places where you already have an array of items and want to present them in a small footprint.',
    how: 'Cards are absolutely stacked with scale and translateY set via inline styles, so only the top card is interactive at rest. On hover or focus the container switches to a normal flex flow and each card is positioned statically. The transition is a single cubic-bezier timed to feel springy without using a JS spring. Touch users toggle with a tap. A badge shows the hidden count.',
  },
  dependencies: [],
  registryDependencies: ['utils', 'use-motion-safe'],
  files: [{ path: 'registry/ui/notice-stack.tsx', type: 'registry:ui' }],
  props: [
    { name: 'items', type: 'NoticeItem[]', description: 'The notifications, newest first. Each has children and an optional key.' },
    { name: 'itemHeight', type: 'number', default: '72', description: 'Height of one item in pixels; needed to place stacked cards.' },
    { name: 'peekGap', type: 'number', default: '8', description: 'Visible gap between stacked cards in pixels.' },
    { name: 'scaleStep', type: 'number', default: '0.04', description: 'Scale step per card in the stack.' },
  ],
  controls: [
    { type: 'range', prop: 'itemHeight', label: 'Item height (px)', min: 48, max: 120, step: 4, default: 72 },
    { type: 'range', prop: 'peekGap', label: 'Peek gap (px)', min: 4, max: 20, step: 2, default: 8 },
    { type: 'range', prop: 'scaleStep', label: 'Scale step', min: 0, max: 0.1, step: 0.01, default: 0.04 },
  ],
  playable: true,
  usage: `'use client'

import { NoticeStack } from '@/components/ui/notice-stack'

export function Example() {
  return (
    <NoticeStack
      itemHeight={72}
      items={[
        { children: <div className="p-4 text-sm font-medium">Your export is ready to download.</div> },
        { children: <div className="p-4 text-sm font-medium">Deployment #48 completed in 42 s.</div> },
        { children: <div className="p-4 text-sm font-medium">New comment on task #12.</div> },
      ]}
    />
  )
}`,
  related: ['expand-card', 'swipe-deck', 'profile-card'],
}
