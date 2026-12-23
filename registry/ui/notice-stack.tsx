'use client'

import { useState, type ReactNode } from 'react'
import { cn } from '@/lib/utils'

const css = `
.wefik-nstack { position: relative; }
.wefik-nstack-wrap { position: relative; overflow: hidden; }
.wefik-nstack-item {
  position: absolute; left: 0; right: 0;
  border-radius: 14px; overflow: hidden;
  background: var(--nbg, #fff); color: var(--nink, #171717);
  box-shadow: 0 1px 3px rgb(0 0 0/.1), 0 1px 2px rgb(0 0 0/.06);
  transition: transform 0.45s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.45s;
  pointer-events: none;
}
.dark .wefik-nstack-item { --nbg: #1c1c1e; --nink: #f0f0f0; }
.wefik-nstack-item[data-top] { position: relative; pointer-events: auto; }
.wefik-nstack[data-open="true"] .wefik-nstack-item { position: relative; pointer-events: auto; opacity: 1; transform: none !important; }
.wefik-nstack[data-open="true"] .wefik-nstack-item + .wefik-nstack-item { margin-top: 8px; }
.wefik-nstack-item:focus-visible { outline: 2px solid #3b82f6; outline-offset: 2px; }
.wefik-nstack-badge {
  display: inline-flex; align-items: center; justify-content: center;
  position: absolute; top: 10px; right: 10px; min-width: 20px; height: 20px;
  padding: 0 5px; border-radius: 999px; font-size: 0.7rem; font-weight: 700;
  background: #ef4444; color: #fff;
}
@media (prefers-reduced-motion: reduce) { .wefik-nstack-item { transition: none; } }
`

export type NoticeItem = {
  children: ReactNode
  key?: string | number
}

export type NoticeStackProps = Omit<React.HTMLAttributes<HTMLDivElement>, 'children'> & {
  items: NoticeItem[]
  /** Height of one item in pixels; needed to place stacked cards. */
  itemHeight?: number
  /** Visible gap between stacked cards. */
  peekGap?: number
  /** Scale step per card in the stack. */
  scaleStep?: number
}

/** Collapsed notification stack that spreads out on hover, focus, or tap. */
export function NoticeStack({
  items,
  itemHeight = 72,
  peekGap = 8,
  scaleStep = 0.04,
  className,
  style,
  onMouseEnter,
  onMouseLeave,
  onFocus,
  onBlur,
  onTouchStart,
  ...props
}: NoticeStackProps) {
  const [open, setOpen] = useState(false)
  const count = items.length
  const hiddenCount = Math.max(count - 1, 0)

  const collapsedHeight = itemHeight + Math.min(hiddenCount, 3) * peekGap

  return (
    <>
      <style href="wefik-notice-stack" precedence="default">{css}</style>
      <div
        {...props}
        data-slot="notice-stack"
        data-open={open}
        className={cn('wefik-nstack', className)}
        style={style}
        onMouseEnter={(e) => { setOpen(true); onMouseEnter?.(e) }}
        onMouseLeave={(e) => { setOpen(false); onMouseLeave?.(e) }}
        onFocus={(e) => { setOpen(true); onFocus?.(e) }}
        onBlur={(e) => { setOpen(false); onBlur?.(e) }}
        onTouchStart={(e) => { setOpen((v) => !v); onTouchStart?.(e) }}
      >
        <div
          className="wefik-nstack-wrap"
          style={{ height: open ? undefined : collapsedHeight }}
        >
          {items.map((item, i) => {
            const isTop = i === 0
            const depth = Math.min(i, 3)
            const scale = 1 - depth * scaleStep
            const translateY = isTop ? 0 : depth * peekGap - i * itemHeight
            return (
              <div
                key={item.key ?? i}
                className="wefik-nstack-item"
                data-top={isTop || undefined}
                tabIndex={isTop ? 0 : -1}
                style={
                  !open
                    ? { transform: `translateY(${translateY}px) scale(${scale})`, transformOrigin: 'bottom center', zIndex: count - i }
                    : { zIndex: count - i }
                }
              >
                {item.children}
              </div>
            )
          })}
        </div>
        {!open && hiddenCount > 0 && (
          <span className="wefik-nstack-badge" aria-label={`${hiddenCount} more notifications`}>{hiddenCount}</span>
        )}
      </div>
    </>
  )
}
