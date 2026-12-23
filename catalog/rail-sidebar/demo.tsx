'use client'

import { RailSidebar, type RailSidebarProps } from '@/components/ui/rail-sidebar'

const FilmIcon = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="2" y="4" width="16" height="12" rx="2" /><path d="M7 4v12M13 4v12M2 8h3M15 8h3M2 12h3M15 12h3" />
  </svg>
)
const SearchIcon = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="8.5" cy="8.5" r="5.5" /><path d="M17 17l-4-4" />
  </svg>
)
const BookmarkIcon = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 3h10a1 1 0 0 1 1 1v13l-6-3-6 3V4a1 1 0 0 1 1-1z" />
  </svg>
)
const ListIcon = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M4 6h12M4 10h12M4 14h8" />
  </svg>
)

const items = [
  { id: 'browse', label: 'Browse', icon: <FilmIcon /> },
  { id: 'search', label: 'Search', icon: <SearchIcon /> },
  { id: 'watchlist', label: 'Watchlist', icon: <BookmarkIcon /> },
  { id: 'lists', label: 'Lists', icon: <ListIcon /> },
]

const films = [
  { title: 'The Passenger', year: 1975, dir: 'Michelangelo Antonioni' },
  { title: 'Scenes from a Marriage', year: 1973, dir: 'Ingmar Bergman' },
  { title: 'Kings of the Road', year: 1976, dir: 'Wim Wenders' },
]

export default function RailSidebarDemo({ defaultExpanded = false, ...props }: Partial<RailSidebarProps>) {
  return (
    <div className="w-full flex overflow-hidden rounded-2xl border border-neutral-200 dark:border-neutral-800" style={{ height: 320 }}>
      <RailSidebar
        {...props}
        items={items}
        defaultExpanded={defaultExpanded}
        logo={<span className="font-bold text-sm tracking-tight">Kinoscope</span>}
        className="border-r border-neutral-200 dark:border-neutral-800"
      />
      <div className="flex-1 p-5 overflow-auto">
        <div className="text-xs font-semibold uppercase tracking-widest opacity-75 mb-4">Recently added</div>
        <div className="space-y-3">
          {films.map((f) => (
            <div key={f.title} className="flex items-baseline gap-3">
              <span className="font-medium text-sm">{f.title}</span>
              <span className="text-xs opacity-75">{f.dir}, {f.year}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
