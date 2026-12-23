'use client'

import { type ReactNode } from 'react'
import { cn } from '@/lib/utils'

const css = `
.wefik-bento { display: grid; gap: var(--bg, 16px); grid-template-columns: repeat(var(--bc, 12), 1fr); }
.wefik-bento-item {
  grid-column: span var(--cs, 12); grid-row: span var(--rs, 1);
  border-radius: 20px; overflow: hidden;
  background: color-mix(in srgb, currentColor 5%, var(--bentobase, transparent));
  border: 1px solid color-mix(in srgb, currentColor 8%, transparent);
  transition: transform 0.3s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.3s;
}
@media (hover: hover) {
  .wefik-bento-item:hover {
    transform: translateY(-3px);
    box-shadow: 0 8px 32px -8px rgb(0 0 0 / .18);
    z-index: 1;
  }
}
.dark .wefik-bento-item { --bentobase: #000; }
/* Responsive breakpoints: tablet goes to 6 cols, phone to 4 */
@media (max-width: 768px) {
  .wefik-bento { --bc: 6; }
  .wefik-bento-item[data-colspan="8"], .wefik-bento-item[data-colspan="9"],
  .wefik-bento-item[data-colspan="10"], .wefik-bento-item[data-colspan="11"],
  .wefik-bento-item[data-colspan="12"] { grid-column: span 6; }
}
@media (max-width: 480px) {
  .wefik-bento { --bc: 4; }
  .wefik-bento-item { grid-column: span 4 !important; }
}
@media (prefers-reduced-motion: reduce) { .wefik-bento-item { transition: none; } }
`

export type BentoItem = {
  children: ReactNode
  /** Grid columns to span (out of 12). */
  colSpan?: number
  /** Grid rows to span. */
  rowSpan?: number
  className?: string
}

export type BentoGridProps = Omit<React.HTMLAttributes<HTMLDivElement>, 'children'> & {
  items: BentoItem[]
  /** Gap between cells in pixels. */
  gap?: number
}

/** A responsive bento grid with per-item spans and a hover lift. Adapts at 768 and 480 px. */
export function BentoGrid({ items, gap = 16, className, style, ...props }: BentoGridProps) {
  return (
    <>
      <style href="wefik-bento-grid" precedence="default">{css}</style>
      <div
        {...props}
        data-slot="bento-grid"
        className={cn('wefik-bento', className)}
        style={{ '--bg': `${gap}px`, ...style } as React.CSSProperties}
      >
        {items.map((item, i) => (
          <div
            key={i}
            className={cn('wefik-bento-item', item.className)}
            data-colspan={item.colSpan ?? 12}
            style={{
              '--cs': item.colSpan ?? 12,
              '--rs': item.rowSpan ?? 1,
            } as React.CSSProperties}
          >
            {item.children}
          </div>
        ))}
      </div>
    </>
  )
}
