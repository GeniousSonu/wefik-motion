'use client'

import { useId, useLayoutEffect, useRef, useState } from 'react'
import { cn } from '@/lib/utils'

const css = `
.wefik-stabs-scroll { overflow-x: auto; overflow-y: hidden; -webkit-overflow-scrolling: touch; }
.wefik-stabs { position: relative; display: inline-flex; gap: 0; }
.wefik-stabs-track { position: absolute; inset: 0; border-radius: 999px; }
.wefik-stabs-indicator {
  position: absolute; top: 0; bottom: 0; border-radius: 999px;
  background: var(--stabs-bg, #000); opacity: .08;
  transform-origin: left center;
  transition: left 0.28s cubic-bezier(0.22, 1, 0.36, 1), width 0.28s cubic-bezier(0.22, 1, 0.36, 1);
}
.dark .wefik-stabs-indicator { background: #fff; }
.wefik-stabs-tab {
  position: relative; z-index: 1; padding: 8px 20px; border: none; background: none;
  font: inherit; font-size: 0.875rem; font-weight: 500; cursor: pointer; color: inherit;
  border-radius: 999px; transition: color 0.18s;
  white-space: nowrap;
}
.wefik-stabs-tab[aria-selected="true"] { font-weight: 600; }
.wefik-stabs-tab:focus-visible { outline: 2px solid #3b82f6; outline-offset: 2px; }
@media (prefers-reduced-motion: reduce) { .wefik-stabs-indicator { transition: none; } }
`

export type SlideTab = {
  id: string
  label: string
  content?: React.ReactNode
}

export type SlideTabsProps = Omit<React.HTMLAttributes<HTMLDivElement>, 'children'> & {
  tabs: SlideTab[]
  defaultTab?: string
  onTabChange?: (id: string) => void
  variant?: 'pill' | 'underline'
}

/** Tabs whose indicator stretches and slides between items. */
export function SlideTabs({ tabs, defaultTab, onTabChange, variant = 'pill', className, style, ...props }: SlideTabsProps) {
  const uid = useId()
  const [active, setActive] = useState(defaultTab ?? tabs[0]?.id ?? '')
  const containerRef = useRef<HTMLDivElement>(null)
  const indicatorRef = useRef<HTMLDivElement>(null)

  // Under the active one from the first paint, and again whenever the width changes. How it gets there is up to the CSS.
  useLayoutEffect(() => {
    const box = containerRef.current
    const mark = indicatorRef.current
    if (!box || !mark) return
    const place = () => {
      const chosen = box.querySelector<HTMLElement>('[aria-selected="true"]')
      if (chosen) Object.assign(mark.style, { left: `${chosen.offsetLeft}px`, width: `${chosen.offsetWidth}px` })
    }
    place()
    if (typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(place)
    observer.observe(box)
    return () => observer.disconnect()
  }, [active, tabs])

  const select = (id: string) => {
    setActive(id)
    onTabChange?.(id)
  }
  // One stop for the Tab key; the arrow keys go from tab to tab.
  const onKeyDown = (event: React.KeyboardEvent, index: number) => {
    const to = { ArrowRight: index + 1, ArrowLeft: index - 1, Home: 0, End: tabs.length - 1 }[event.key]
    if (to === undefined) return
    event.preventDefault()
    const next = (to + tabs.length) % tabs.length
    select(tabs[next].id)
    containerRef.current?.querySelectorAll<HTMLElement>('[role="tab"]')[next]?.focus()
  }

  return (
    <>
      <style href="wefik-slide-tabs" precedence="default">{css}</style>
      <div {...props} data-slot="slide-tabs" className={cn(className)} style={style}>
        <div className="wefik-stabs-scroll">
        <div
          ref={containerRef}
          role="tablist"
          aria-label="Navigation tabs"
          className={cn(
            'wefik-stabs',
            variant === 'pill' && 'bg-neutral-100 dark:bg-neutral-800 rounded-full p-1',
            variant === 'underline' && 'border-b border-neutral-200 dark:border-neutral-700'
          )}
        >
          <div className="wefik-stabs-indicator" ref={indicatorRef} />
          {tabs.map((tab, index) => (
            <button
              key={tab.id}
              type="button"
              tabIndex={tab.id === active ? 0 : -1}
              onKeyDown={(event) => onKeyDown(event, index)}
              id={`${uid}-tab-${tab.id}`}
              role="tab"
              aria-selected={tab.id === active}
              aria-controls={`${uid}-panel-${tab.id}`}
              className="wefik-stabs-tab"
              onClick={() => select(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>
        </div>
        {tabs.map((tab) => (
          <div
            key={tab.id}
            id={`${uid}-panel-${tab.id}`}
            role="tabpanel"
            tabIndex={0}
            aria-labelledby={`${uid}-tab-${tab.id}`}
            hidden={tab.id !== active}
          >
            {tab.content}
          </div>
        ))}
      </div>
    </>
  )
}
