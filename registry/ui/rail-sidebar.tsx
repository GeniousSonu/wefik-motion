'use client'

import { useState } from 'react'
import { cn } from '@/lib/utils'

const css = `
.wefik-rail {
  display: flex; flex-direction: column; overflow: hidden;
  height: 100%;
  transition: width 0.28s cubic-bezier(0.22, 1, 0.36, 1);
}
.wefik-rail[data-expanded="true"] { width: var(--rail-w-open, 220px); }
.wefik-rail[data-expanded="false"] { width: var(--rail-w-closed, 60px); }
.wefik-rail-top { display: flex; align-items: center; padding: 12px; gap: 8px; }
.wefik-rail-toggle {
  flex-shrink: 0; width: 36px; height: 36px; border-radius: 10px; border: none; background: none;
  cursor: pointer; display: flex; align-items: center; justify-content: center;
  font: inherit; color: inherit; transition: background 0.15s;
}
.wefik-rail-toggle:hover { background: color-mix(in srgb, currentColor 8%, transparent); }
.wefik-rail-toggle:focus-visible { outline: 2px solid #3b82f6; outline-offset: 2px; }
.wefik-rail-logo { overflow: hidden; white-space: nowrap; font-weight: 700; font-size: 0.9375rem; opacity: 0; transition: opacity 0.2s 0.1s; }
.wefik-rail[data-expanded="true"] .wefik-rail-logo { opacity: 1; }
.wefik-rail-nav { flex: 1; overflow-y: auto; overflow-x: hidden; padding: 4px; display: flex; flex-direction: column; gap: 2px; }
.wefik-rail-item {
  display: flex; align-items: center; gap: 12px; padding: 10px 10px;
  border-radius: 10px; border: none; background: none; cursor: pointer;
  font: inherit; font-size: 0.875rem; font-weight: 500; color: inherit;
  text-align: left; white-space: nowrap; overflow: hidden;
  transition: background 0.15s;
  position: relative;
}
.wefik-rail-item:hover { background: color-mix(in srgb, currentColor 8%, transparent); }
.wefik-rail-item[aria-current="page"] { background: color-mix(in srgb, currentColor 12%, transparent); font-weight: 600; }
.wefik-rail-item:focus-visible { outline: 2px solid #3b82f6; outline-offset: 2px; }
.wefik-rail-icon { flex-shrink: 0; width: 20px; height: 20px; display: flex; align-items: center; justify-content: center; }
.wefik-rail-label { overflow: hidden; opacity: 0; transition: opacity 0.2s 0.1s; white-space: nowrap; }
.wefik-rail[data-expanded="true"] .wefik-rail-label { opacity: 1; }
.wefik-rail-tooltip {
  position: absolute; left: calc(100% + 8px); top: 50%; transform: translateY(-50%);
  background: #111; color: #fff; border-radius: 6px; padding: 4px 8px;
  font-size: 0.75rem; white-space: nowrap; pointer-events: none; z-index: 50;
  opacity: 0; transition: opacity 0.12s;
}
.dark .wefik-rail-tooltip { background: #fff; color: #111; }
@media (hover: hover) {
  .wefik-rail[data-expanded="false"] .wefik-rail-item:hover .wefik-rail-tooltip { opacity: 1; }
}
@media (prefers-reduced-motion: reduce) { .wefik-rail, .wefik-rail-label, .wefik-rail-logo { transition: none; } }
`

export type RailItem = {
  id: string
  label: string
  icon: React.ReactNode
  href?: string
}

export type RailSidebarProps = Omit<React.HTMLAttributes<HTMLElement>, 'children'> & {
  items: RailItem[]
  logo?: React.ReactNode
  defaultExpanded?: boolean
  defaultItem?: string
  onItemChange?: (id: string) => void
  openWidth?: number
  closedWidth?: number
}

/** A collapsible sidebar that collapses to an icon rail with tooltips. */
export function RailSidebar({ items, logo, defaultExpanded = false, defaultItem, onItemChange, openWidth = 220, closedWidth = 60, className, style, ...props }: RailSidebarProps) {
  const [expanded, setExpanded] = useState(defaultExpanded)
  const [active, setActive] = useState(defaultItem ?? items[0]?.id ?? '')

  const select = (id: string) => { setActive(id); onItemChange?.(id) }

  return (
    <>
      <style href="wefik-rail-sidebar" precedence="default">{css}</style>
      <aside
        {...(props as React.HTMLAttributes<HTMLElement>)}
        data-slot="rail-sidebar"
        data-expanded={expanded}
        className={cn('wefik-rail', className)}
        style={{ '--rail-w-open': `${openWidth}px`, '--rail-w-closed': `${closedWidth}px`, ...style } as React.CSSProperties}
        aria-label="Sidebar navigation"
      >
        <div className="wefik-rail-top">
          <button
            type="button"
            className="wefik-rail-toggle"
            aria-expanded={expanded}
            aria-label={expanded ? 'Collapse sidebar' : 'Expand sidebar'}
            onClick={() => setExpanded((v) => !v)}
          >
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden="true">
              <path d={expanded ? 'M4 4l10 10M14 4L4 14' : 'M3 5h12M3 9h12M3 13h12'} />
            </svg>
          </button>
          {logo && <div className="wefik-rail-logo">{logo}</div>}
        </div>
        <nav className="wefik-rail-nav">
          {items.map((item) => {
            // Something with an address is a link, so it can be opened in a new tab.
            const Tag = item.href ? 'a' : 'button'
            return (
              <Tag
                key={item.id}
                {...(item.href ? { href: item.href } : { type: 'button' as const })}
                className="wefik-rail-item"
                aria-current={item.id === active ? 'page' : undefined}
                aria-label={item.label}
                onClick={() => select(item.id)}
              >
                <span className="wefik-rail-icon">{item.icon}</span>
                <span className="wefik-rail-label">{item.label}</span>
                {!expanded && (
                  <span className="wefik-rail-tooltip" aria-hidden="true">{item.label}</span>
                )}
              </Tag>
            )
          })}
        </nav>
      </aside>
    </>
  )
}
