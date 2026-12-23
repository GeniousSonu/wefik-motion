'use client'

import { useRef, useState, type ReactNode } from 'react'
import { useMotionSafe } from '@/hooks/wefik/use-motion-safe'
import { cn } from '@/lib/utils'

const css = `
.wefik-expand { border-radius: 16px; background: #fff; color: #171717; overflow: hidden;
  box-shadow: 0 1px 3px rgb(0 0 0/.1), 0 1px 2px rgb(0 0 0/.06); }
.dark .wefik-expand { background: #1c1c1e; color: #f0f0f0; }
.wefik-expand-toggle { width: 100%; text-align: left; display: flex; align-items: center; gap: 12px; padding: 20px 20px; background: none; border: none; cursor: pointer; color: inherit; font: inherit; }
.wefik-expand-toggle:focus-visible { outline: 2px solid #3b82f6; outline-offset: -2px; }
.wefik-expand-title { flex: 1; font-size: 1rem; font-weight: 600; line-height: 1.3; }
.wefik-expand-summary { font-size: 0.875rem; color: color-mix(in srgb, currentColor 60%, transparent); line-height: 1.4; }
.wefik-expand-chevron { flex: none; width: 20px; height: 20px; transition: transform 0.3s cubic-bezier(0.22, 1, 0.36, 1); }
.wefik-expand[data-open="true"] .wefik-expand-chevron { transform: rotate(180deg); }
.wefik-expand-body { overflow: hidden; transition: height 0.35s cubic-bezier(0.22, 1, 0.36, 1); }
.wefik-expand-inner { padding: 0 20px 20px; }
@media (prefers-reduced-motion: reduce) { .wefik-expand-chevron, .wefik-expand-body { transition: none; } }
`

export type ExpandCardProps = Omit<React.HTMLAttributes<HTMLDivElement>, 'children'> & {
  /** Short title shown on the toggle row. */
  title: string
  /** One-line preview text visible when collapsed. */
  summary?: string
  /** The extra content revealed on expand. */
  children: ReactNode
  /** Icon or image shown to the left of the title. */
  icon?: ReactNode
  /** Start open. */
  defaultOpen?: boolean
  /** Controlled open state. */
  open?: boolean
  onOpenChange?: (open: boolean) => void
}

/** A card that opens in place to reveal more content, with its height animated. */
export function ExpandCard({ title, summary, icon, defaultOpen = false, open, onOpenChange, children, className, style, ...props }: ExpandCardProps) {
  const motionSafe = useMotionSafe()
  const [innerOpen, setInnerOpen] = useState(defaultOpen)
  const bodyRef = useRef<HTMLDivElement>(null)
  const innerRef = useRef<HTMLDivElement>(null)
  const isOpen = open !== undefined ? open : innerOpen

  const toggle = () => {
    const next = !isOpen
    if (open === undefined) setInnerOpen(next)
    onOpenChange?.(next)
    // Animate height by reading inner height
    const body = bodyRef.current
    const inner = innerRef.current
    if (!body || !inner || !motionSafe) return
    if (next) {
      body.style.height = `${inner.offsetHeight}px`
      const onEnd = () => {
        body.style.height = 'auto'
        body.removeEventListener('transitionend', onEnd)
      }
      body.addEventListener('transitionend', onEnd, { once: true })
    } else {
      body.style.height = `${inner.offsetHeight}px`
      // Force reflow
      void body.offsetHeight
      body.style.height = '0'
    }
  }

  return (
    <>
      <style href="wefik-expand-card" precedence="default">{css}</style>
      <div {...props} data-slot="expand-card" data-open={isOpen} className={cn('wefik-expand', className)} style={style}>
        <button
          type="button"
          className="wefik-expand-toggle"
          aria-expanded={isOpen}
          onClick={toggle}>
          {icon && <span className="flex-none" aria-hidden="true">{icon}</span>}
          <span className="wefik-expand-title">{title}
            {summary && !isOpen && <span className="block wefik-expand-summary">{summary}</span>}
          </span>
          <svg className="wefik-expand-chevron" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
            <path fillRule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z" clipRule="evenodd" />
          </svg>
        </button>
        <div
          ref={bodyRef}
          className="wefik-expand-body"
          style={{ height: isOpen ? (motionSafe ? undefined : 'auto') : 0 }}
          hidden={!isOpen && !motionSafe ? true : undefined}
          aria-hidden={!isOpen}>
          <div ref={innerRef} className="wefik-expand-inner">{children}</div>
        </div>
      </div>
    </>
  )
}
