'use client'

import { useState } from 'react'
import { cn } from '@/lib/utils'

const css = `
.wefik-mason-chips { display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 20px; }
.wefik-mason-chip { padding: 6px 14px; border-radius: 999px; border: 1.5px solid color-mix(in srgb, currentColor 16%, transparent); background: none; cursor: pointer; font: inherit; font-size: 0.875rem; font-weight: 500; color: inherit; transition: background 0.15s, border-color 0.15s; }
.wefik-mason-chip[data-active="true"] { background: var(--mason-chip-bg, #171717); color: var(--mason-chip-ink, #fff); border-color: transparent; }
.dark .wefik-mason-chip[data-active="true"] { --mason-chip-bg: #f5f5f5; --mason-chip-ink: #0a0a0a; }
.wefik-mason-chip:focus-visible { outline: 2px solid #3b82f6; outline-offset: 2px; }
.wefik-mason-item { break-inside: avoid; margin-bottom: var(--mg, 16px); border-radius: 16px; overflow: hidden; animation: wefik-mason-in 0.4s cubic-bezier(0.22, 1, 0.36, 1); }
.wefik-mason-item[hidden] { display: none; }
@keyframes wefik-mason-in { from { opacity: 0; transform: scale(0.94); } }
@media (prefers-reduced-motion: reduce) { .wefik-mason-item { animation: none; } }
`

export type MasonryItem = {
  id: string | number
  tags: string[]
  children: React.ReactNode
}

export type MasonryGridProps = Omit<React.HTMLAttributes<HTMLDivElement>, 'children'> & {
  items: MasonryItem[]
  /** The most columns there can be. */
  columns?: number
  /** The narrowest a column may get, in pixels. Fewer columns are shown when there is no room. */
  minColumn?: number
  gap?: number
  allLabel?: string
}

/** Cards of any height packed into columns, with a filter for their tags. */
export function MasonryGrid({ items, columns = 3, minColumn = 200, gap = 16, allLabel = 'All', className, style, ...props }: MasonryGridProps) {
  const [active, setActive] = useState<string | null>(null)
  const tags = Array.from(new Set(items.flatMap((it) => it.tags)))

  const visible = (item: MasonryItem) => !active || item.tags.includes(active)

  return (
    <>
      <style href="wefik-masonry-grid" precedence="default">{css}</style>
      <div {...props} data-slot="masonry-grid" className={cn(className)} style={style}>
        {tags.length > 0 && (
          <div className="wefik-mason-chips" role="group" aria-label="Filter">
            <button type="button" className="wefik-mason-chip" data-active={active === null} aria-pressed={active === null} onClick={() => setActive(null)}>{allLabel}</button>
            {tags.map((tag) => (
              <button key={tag} type="button" className="wefik-mason-chip" data-active={active === tag} aria-pressed={active === tag} onClick={() => setActive((v) => v === tag ? null : tag)}>{tag}</button>
            ))}
          </div>
        )}
        <div className="wefik-mason-grid" style={{ columns: `${minColumn}px ${columns}`, columnGap: gap, '--mg': `${gap}px` } as React.CSSProperties}>
          {items.map((item) => (
            <div
              key={item.id}
              className="wefik-mason-item"
              hidden={!visible(item)}
            >
              {item.children}
            </div>
          ))}
        </div>
      </div>
    </>
  )
}
