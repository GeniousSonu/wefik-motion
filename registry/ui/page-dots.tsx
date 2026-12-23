'use client'

import { useId } from 'react'
import { cn } from '@/lib/utils'

const css = `
.wefik-pdots-nav { width: 100%; }
.wefik-pdots { display: flex; align-items: center; justify-content: center; gap: 4px; list-style: none; padding: 0; margin: 0; }
.wefik-pdots li { flex: 0 1 36px; min-width: 0; }
.wefik-pdot-btn {
  display: flex; align-items: center; justify-content: center;
  width: 100%; height: 36px; padding: 0; border-radius: 8px; border: 1.5px solid color-mix(in srgb, currentColor 16%, transparent);
  background: none; cursor: pointer; font: inherit; font-size: 0.875rem; font-weight: 500;
  color: inherit; transition: background 0.15s, border-color 0.15s, color 0.15s;
}
.wefik-pdot-btn[aria-current="page"] {
  background: var(--pdot-active-bg, #171717); color: var(--pdot-active-ink, #fff); border-color: transparent; font-weight: 700;
}
.dark .wefik-pdot-btn[aria-current="page"] { --pdot-active-bg: #f5f5f5; --pdot-active-ink: #0a0a0a; }
.wefik-pdot-btn:not([aria-current]):not(:disabled):hover { background: color-mix(in srgb, currentColor 8%, transparent); }
.wefik-pdot-btn:disabled { opacity: 0.35; cursor: default; }
.wefik-pdot-gap { display: block; text-align: center; opacity: 0.5; }
.wefik-pdot-btn:focus-visible { outline: 2px solid #3b82f6; outline-offset: 2px; }
@media (prefers-reduced-motion: reduce) { .wefik-pdot-btn { transition: none; } }
`

export type PageDotsProps = Omit<React.HTMLAttributes<HTMLElement>, 'children'> & {
  total: number
  current: number
  /** How many places there are, gaps included, without the arrows. At least 5. */
  window?: number
  onPageChange?: (page: number) => void
  showPrevNext?: boolean
}

/** Always the same number of places, so the buttons do not move under the pointer. */
function getWindow(total: number, current: number, size: number): (number | '...')[] {
  const places = Math.max(size, 5)
  if (total <= places) return Array.from({ length: total }, (_, i) => i + 1)
  // First, last and both gaps take four places. Near an end one gap is not needed and its place shows a page.
  const inner = places - 4
  const start = Math.min(Math.max(current - Math.floor(inner / 2), 3), total - inner - 1)
  const end = start + inner - 1
  return [1, start > 3 ? '...' : 2, ...Array.from({ length: inner }, (_, i) => start + i), end < total - 2 ? '...' : total - 1, total]
}

/** Pagination with a morphing window of page numbers. */
export function PageDots({ total, current, window: win = 7, onPageChange, showPrevNext = true, className, style, ...props }: PageDotsProps) {
  const uid = useId()
  const pages = getWindow(total, current, win)

  const go = (page: number) => { if (page >= 1 && page <= total) onPageChange?.(page) }

  return (
    <>
      <style href="wefik-page-dots" precedence="default">{css}</style>
      <nav {...props} aria-label="Pagination" data-slot="page-dots" className={cn('wefik-pdots-nav', className)} style={style}>
        <ul className="wefik-pdots">
          {showPrevNext && (
            <li>
              <button type="button" className="wefik-pdot-btn" onClick={() => go(current - 1)} aria-label="Previous page" disabled={current <= 1}>‹</button>
            </li>
          )}
          {pages.map((p, i) => (
            <li key={`${uid}-${i}`}>
              {p === '...' ? (
                <span className="wefik-pdot-gap" aria-hidden="true">…</span>
              ) : (
                <button
                  type="button"
                  className="wefik-pdot-btn"
                  aria-current={p === current ? 'page' : undefined}
                  aria-label={`Page ${p}`}
                  onClick={() => go(p as number)}>
                  {p}
                </button>
              )}
            </li>
          ))}
          {showPrevNext && (
            <li>
              <button type="button" className="wefik-pdot-btn" onClick={() => go(current + 1)} aria-label="Next page" disabled={current >= total}>›</button>
            </li>
          )}
        </ul>
      </nav>
    </>
  )
}
