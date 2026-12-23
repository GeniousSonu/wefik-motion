'use client'

import { useState, type ReactNode } from 'react'
import { useMotionSafe } from '@/hooks/wefik/use-motion-safe'
import { cn } from '@/lib/utils'

const css = `
.wefik-fg-chips { display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 20px; }
.wefik-fg-chip { padding: 6px 14px; border-radius: 999px; border: 1.5px solid color-mix(in srgb, currentColor 16%, transparent); background: none; cursor: pointer; font: inherit; font-size: 0.875rem; font-weight: 500; color: inherit; transition: background 0.15s, border-color 0.15s, color 0.15s; }
.wefik-fg-chip[data-active="true"] { background: var(--chip-active-bg, #171717); color: var(--chip-active-ink, #fff); border-color: transparent; }
.dark .wefik-fg-chip[data-active="true"] { --chip-active-bg: #f5f5f5; --chip-active-ink: #0a0a0a; }
.wefik-fg-chip:focus-visible { outline: 2px solid #3b82f6; outline-offset: 2px; }
.wefik-fg-grid { display: grid; gap: var(--fg-gap, 16px); grid-template-columns: repeat(auto-fill, minmax(var(--fg-min, 200px), 1fr)); }
.wefik-fg-item { transition: transform 0.35s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.3s; }
.wefik-fg-item[data-hidden] { opacity: 0; transform: scale(0.9); pointer-events: none; height: 0; overflow: hidden; }
@media (prefers-reduced-motion: reduce) { .wefik-fg-item, .wefik-fg-chip { transition: none; } }
`

export type FilterGridItem = {
  id: string | number
  /** Tags that this item belongs to. */
  tags: string[]
  children: ReactNode
}

export type FilterGridProps = Omit<React.HTMLAttributes<HTMLDivElement>, 'children'> & {
  items: FilterGridItem[]
  /** Label for the "show all" chip. */
  allLabel?: string
  /** Gap between items in pixels. */
  gap?: number
  /** Minimum item width. */
  minWidth?: number
}

/** Filter chips that filter a grid. Items fade out and in with a brief scale. */
export function FilterGrid({ items, allLabel = 'All', gap = 16, minWidth = 200, className, style, ...props }: FilterGridProps) {
  const motionSafe = useMotionSafe()
  const [active, setActive] = useState<string | null>(null)

  // Collect all unique tags
  const tags = Array.from(new Set(items.flatMap((it) => it.tags)))

  const visible = (item: FilterGridItem) => !active || item.tags.includes(active)

  return (
    <>
      <style href="wefik-filter-grid" precedence="default">{css}</style>
      <div
        {...props}
        data-slot="filter-grid"
        className={cn(className)}
        style={style}
      >
        <div className="wefik-fg-chips" role="group" aria-label="Filter by category">
          <button
            type="button"
            className="wefik-fg-chip"
            data-active={active === null}
            onClick={() => setActive(null)}
          >
            {allLabel}
          </button>
          {tags.map((tag) => (
            <button
              key={tag}
              type="button"
              className="wefik-fg-chip"
              data-active={active === tag}
              onClick={() => setActive((v) => v === tag ? null : tag)}
            >
              {tag}
            </button>
          ))}
        </div>
        <div
          className="wefik-fg-grid"
          style={{ '--fg-gap': `${gap}px`, '--fg-min': `${minWidth}px` } as React.CSSProperties}
        >
          {items.map((item) => (
            <div
              key={item.id}
              className="wefik-fg-item"
              data-hidden={(!visible(item) && motionSafe) || undefined}
              aria-hidden={!visible(item)}
            >
              {item.children}
            </div>
          ))}
        </div>
      </div>
    </>
  )
}
