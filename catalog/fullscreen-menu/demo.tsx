'use client'

import { FullscreenMenu, type FullscreenMenuProps } from '@/components/ui/fullscreen-menu'

const links = [
  { id: 'collection', label: 'Collection' },
  { id: 'exhibitions', label: 'Exhibitions' },
  { id: 'events', label: 'Events' },
  { id: 'visit', label: 'Plan your visit' },
]

export default function FullscreenMenuDemo(props: Partial<FullscreenMenuProps>) {
  return (
    <div className="relative w-full overflow-hidden rounded-2xl bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800" style={{ height: 320 }}>
      {/* Fake page content behind the trigger */}
      <div className="absolute inset-0 p-6 pointer-events-none select-none" aria-hidden="true">
        <div className="text-xs font-bold tracking-widest uppercase opacity-75 mb-6">Hartley Museum of Art</div>
        <div className="space-y-3">
          <div className="h-3 w-3/4 rounded bg-neutral-200 dark:bg-neutral-700" />
          <div className="h-3 w-1/2 rounded bg-neutral-200 dark:bg-neutral-700" />
          <div className="h-3 w-2/3 rounded bg-neutral-200 dark:bg-neutral-700" />
        </div>
      </div>
      {/* Trigger sits in the top-right corner like a real hamburger */}
      <div className="absolute top-4 right-4 z-10">
        <FullscreenMenu {...props} links={links} triggerLabel="Open menu" />
      </div>
    </div>
  )
}
