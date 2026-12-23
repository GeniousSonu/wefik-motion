'use client'

import { CommandMenu, type CommandMenuProps } from '@/components/ui/command-menu'

const SearchIcon = () => (
  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden="true">
    <circle cx="5.5" cy="5.5" r="3.5" /><path d="M11 11l-2.5-2.5" />
  </svg>
)
const FileIcon = () => (
  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden="true">
    <path d="M8 2H4a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V5z" /><path d="M8 2v3h3" />
  </svg>
)
const BookmarkIcon = () => (
  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden="true">
    <path d="M3 2h8a1 1 0 0 1 1 1v9l-5-2.5L2 12V3a1 1 0 0 1 1-1z" />
  </svg>
)
const ClockIcon = () => (
  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden="true">
    <circle cx="7" cy="7" r="5" /><path d="M7 4v3l2 1.5" />
  </svg>
)

const items = [
  { id: 'search', label: 'Search everything', icon: <SearchIcon />, keys: ['⌘', 'K'] },
  { id: 'esterhazy', label: 'Esterhazy Quartet, Wigmore Hall', group: 'Recent', icon: <ClockIcon /> },
  { id: 'dutch-masters', label: 'Still Life: Dutch Masters', group: 'Recent', icon: <ClockIcon /> },
  { id: 'walnut-rye', label: 'Walnut and rye loaf', group: 'Recipes', icon: <FileIcon /> },
  { id: 'cardamom-rice', label: 'Cardamom rice pudding', group: 'Recipes', icon: <FileIcon /> },
  { id: 'shortbread', label: 'Brown butter shortbread', group: 'Recipes', icon: <FileIcon /> },
  { id: 'save', label: 'Save to collection', group: 'Actions', icon: <BookmarkIcon />, keys: ['⌘', 'S'] },
]

export default function CommandMenuDemo(props: Partial<CommandMenuProps>) {
  return (
    <div className="relative w-full overflow-hidden rounded-2xl bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800" style={{ height: 280 }}>
      {/* Fake page content */}
      <div className="absolute inset-0 p-5 pointer-events-none select-none" aria-hidden="true">
        <div className="text-xs font-bold tracking-widest uppercase opacity-75 mb-8">Meridian Bakery</div>
        <div className="space-y-2">
          <div className="h-2.5 w-2/3 rounded bg-neutral-200 dark:bg-neutral-700" />
          <div className="h-2.5 w-1/2 rounded bg-neutral-200 dark:bg-neutral-700" />
          <div className="h-2.5 w-3/5 rounded bg-neutral-200 dark:bg-neutral-700" />
        </div>
      </div>
      {/* Trigger in the top-right, like a real search bar */}
      <div className="absolute top-4 right-4 z-10">
        <CommandMenu {...props} items={items} triggerLabel="Search…" />
      </div>
    </div>
  )
}
