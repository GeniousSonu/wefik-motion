import type { ComponentMeta } from '../types'

export const dragList: ComponentMeta = {
  name: 'drag-list',
  title: 'Drag List',
  description: 'A reorderable list that works by drag-and-drop and by keyboard, with live-region announcements.',
  category: 'micro',
  addedIn: '0.4.0',
  tags: ['drag', 'sortable', 'reorder', 'list', 'keyboard', 'dnd', 'accessible'],
  about: {
    use: 'For playlists, settings, tasks and any short list whose order is up to the reader. It works with a mouse, a finger on the handle and the keyboard, so nobody is left out. For moving things between several lists, or for lists of hundreds, use a dedicated library.',
    how: 'The entry in your hand follows the pointer, and changes places with its neighbour once it is past the middle of it. The neighbours are already in their new places by then: each starts from where it was and slides over, which is quick for the browser to draw. On touch only the handle drags, so the page can still be scrolled. With the keyboard, Space picks an entry up, arrow keys move it and Escape puts it back, and each step is announced.',
  },
  dependencies: [],
  registryDependencies: ['utils', 'wasp'],
  files: [{ path: 'registry/ui/drag-list.tsx', type: 'registry:ui' }],
  props: [
    { name: 'items', type: 'DragListItem[]', description: 'Array of { id, content } objects.' },
    { name: 'onChange', type: '(items: DragListItem[]) => void', description: 'Called with the new order when an entry is put down somewhere else.' },
    { name: 'label', type: 'string', default: "'Sortable list'", description: 'Accessible label for the list.' },
  ],
  controls: [],
  snippet: { children: `<DragListItem id="1">First item</DragListItem>` },
  usage: `'use client'
import { useState } from 'react'
import { DragList, type DragListItem } from '@/components/ui/drag-list'

export function Example() {
  const [items, setItems] = useState<DragListItem[]>([
    { id: '1', content: 'Introduction' },
    { id: '2', content: 'Installation' },
    { id: '3', content: 'Quick start' },
  ])
  return <DragList items={items} onChange={setItems} label="Documentation sections" />
}`,
  related: ['swipe-row', 'smooth-accordion', 'progress-steps'],
}
