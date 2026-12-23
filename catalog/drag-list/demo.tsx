'use client'

import { useState } from 'react'
import { DragList, type DragListItem } from '@/components/ui/drag-list'

const INITIAL: DragListItem[] = [
  { id: '1', content: 'Doors and soup' },
  { id: '2', content: 'The Harbour Choir' },
  { id: '3', content: 'Two poems by Ines' },
  { id: '4', content: 'Raffle' },
  { id: '5', content: 'Last song, lights up' },
]

export default function DragListDemo() {
  const [items, setItems] = useState(INITIAL)

  return (
    <div className="w-full max-w-sm p-6">
      <p className="mb-4 text-xs font-medium uppercase tracking-widest text-neutral-600 dark:text-neutral-400">
        Tonight, in this order
      </p>
      <DragList items={items} onChange={setItems} label="Running order" />
      <p className="mt-4 text-xs text-neutral-600 dark:text-neutral-400">
        With the keyboard: Tab to a handle, Space, then the arrow keys.
      </p>
    </div>
  )
}
