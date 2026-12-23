'use client'

import { useLayoutEffect, useRef, useState } from 'react'
import { cn } from '@/lib/utils'

const css = `
.wefik-mtbar {
  position: relative; display: flex; align-items: stretch;
  background: var(--mtbar-bg, #fff); border-radius: 20px;
  padding: 6px; gap: 0;
  box-shadow: 0 2px 24px color-mix(in srgb, #000 10%, transparent);
}
.dark .wefik-mtbar { --mtbar-bg: #1a1a1a; }
.wefik-mtbar-bubble {
  position: absolute; border-radius: 14px;
  background: color-mix(in srgb, currentColor 10%, transparent);
  transition: left 0.3s cubic-bezier(0.34, 1.56, 0.64, 1), width 0.3s cubic-bezier(0.34, 1.56, 0.64, 1), top 0.3s, height 0.3s;
  pointer-events: none;
}
.wefik-mtbar-item {
  flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center;
  gap: 3px; padding: 10px 8px; border: none; background: none; cursor: pointer;
  font: inherit; font-size: 0.6875rem; font-weight: 500; color: inherit;
  opacity: 0.75; border-radius: 14px; transition: opacity 0.18s;
  position: relative; z-index: 1;
}
.wefik-mtbar-item[aria-current="page"] { opacity: 1; font-weight: 700; }
.wefik-mtbar-item:focus-visible { outline: 2px solid #3b82f6; outline-offset: 2px; }
.wefik-mtbar-icon { width: 22px; height: 22px; }
@media (prefers-reduced-motion: reduce) { .wefik-mtbar-bubble { transition: none; } }
`

export type MobileTabItem = {
  id: string
  label: string
  icon: React.ReactNode
}

export type MobileTabBarProps = Omit<React.HTMLAttributes<HTMLElement>, 'children'> & {
  items: MobileTabItem[]
  defaultItem?: string
  onItemChange?: (id: string) => void
}

/** A bottom navigation bar with a bubble that hops to the active item. */
export function MobileTabBar({ items, defaultItem, onItemChange, className, style, ...props }: MobileTabBarProps) {
  const [active, setActive] = useState(defaultItem ?? items[0]?.id ?? '')
  const containerRef = useRef<HTMLDivElement>(null)
  const bubbleRef = useRef<HTMLDivElement>(null)

  // Under the active one from the first paint, and again whenever the width changes. How it gets there is up to the CSS.
  useLayoutEffect(() => {
    const box = containerRef.current
    const mark = bubbleRef.current
    if (!box || !mark) return
    const place = () => {
      const chosen = box.querySelector<HTMLElement>('[aria-current="page"]')
      if (chosen) Object.assign(mark.style, { left: `${chosen.offsetLeft}px`, top: `${chosen.offsetTop}px`, width: `${chosen.offsetWidth}px`, height: `${chosen.offsetHeight}px` })
    }
    place()
    if (typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(place)
    observer.observe(box)
    return () => observer.disconnect()
  }, [active, items])

  const select = (id: string) => { setActive(id); onItemChange?.(id) }

  return (
    <>
      <style href="wefik-mobile-tab-bar" precedence="default">{css}</style>
      <nav
        {...(props as React.HTMLAttributes<HTMLElement>)}
        data-slot="mobile-tab-bar"
        aria-label="Navigation"
        className={cn(className)}
        style={style}
      >
        <div ref={containerRef} className="wefik-mtbar">
          <div ref={bubbleRef} className="wefik-mtbar-bubble" aria-hidden="true" />
          {items.map((item) => (
            <button
              key={item.id}
              type="button"
              className="wefik-mtbar-item"
              aria-current={item.id === active ? 'page' : undefined}
              aria-label={item.label}
              onClick={() => select(item.id)}
            >
              <span className="wefik-mtbar-icon">{item.icon}</span>
              <span>{item.label}</span>
            </button>
          ))}
        </div>
      </nav>
    </>
  )
}
