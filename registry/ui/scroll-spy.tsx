'use client'

import { useEffect, useRef, useState } from 'react'
import { onScroll, scrollerOf } from '@/lib/wefik/wasp-scroll'
import { scope } from '@/lib/wefik/wasp'
import { cn } from '@/lib/utils'

export interface ScrollSpyItem {
  id: string
  label: string
  /** Nesting level, 1 = top-level, 2 = sub-heading. */
  depth?: number
}

export type ScrollSpyProps = Omit<React.HTMLAttributes<HTMLElement>, 'children'> & {
  /** The table of contents items. Each `id` must match a heading element's id on the page. */
  items: ScrollSpyItem[]
  /** Where the trigger line sits in the viewport, as a CSS percentage from the top. */
  offset?: number
  /** Called when the active section changes. */
  onActiveChange?: (id: string) => void
}

/**
 * A table of contents that highlights the section currently in view.
 * Each item's `id` should match a heading element on the page.
 */
export function ScrollSpy({ items, offset = 25, onActiveChange, className, ...props }: ScrollSpyProps) {
  const [active, setActive] = useState(items[0]?.id ?? '')
  const navRef = useRef<HTMLElement>(null)

  useEffect(() => {
    if (!items.length) return
    const nav = navRef.current
    if (!nav) return

    const stops: (() => void)[] = []

    const s = scope(() => {
      items.forEach((item, index) => {
        const target = document.getElementById(item.id)
        if (!target) return
        const scroller = scrollerOf(target)

        // The active section is whichever one's trigger has most recently been entered going down,
        // and not yet left going down.
        stops.push(
          onScroll({
            trigger: target,
            scroller,
            start: `top ${offset}%`,
            end: `bottom ${offset}%`,
            onEnter() {
              setActive(item.id)
              onActiveChange?.(item.id)
            },
            onEnterBack() {
              setActive(item.id)
              onActiveChange?.(item.id)
            },
            // When leaving going down, hand off to the next item if it exists.
            onLeave() {
              const next = items[index + 1]
              if (next) {
                setActive(next.id)
                onActiveChange?.(next.id)
              }
            },
          }).stop,
        )
      })
    }, document)

    return () => {
      stops.forEach((stop) => stop())
      s.revert()
    }
  }, [items, offset, onActiveChange])

  return (
    <nav
      {...props}
      ref={navRef}
      data-slot="scroll-spy"
      aria-label="Table of contents"
      className={cn('flex flex-col gap-0.5', className)}
    >
      {items.map((item) => {
        const isActive = active === item.id
        return (
          <a
            key={item.id}
            href={`#${item.id}`}
            aria-current={isActive ? 'location' : undefined}
            className={cn(
              'rounded-md px-3 py-1.5 text-sm transition-colors',
              item.depth === 2 && 'pl-6',
              isActive
                ? 'bg-neutral-100 font-medium text-neutral-900 dark:bg-neutral-800 dark:text-neutral-100'
                : 'text-neutral-600 hover:bg-neutral-50 hover:text-neutral-700 dark:text-neutral-400 dark:hover:bg-neutral-800/50 dark:hover:text-neutral-300',
            )}
          >
            {item.label}
          </a>
        )
      })}
    </nav>
  )
}
