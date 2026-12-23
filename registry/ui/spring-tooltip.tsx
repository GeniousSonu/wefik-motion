'use client'

import { cloneElement, createContext, useCallback, useContext, useEffect, useId, useRef, useState } from 'react'
import { cn } from '@/lib/utils'

const CSS = `
.wefik-tooltip-wrap { position: relative; display: inline-flex; }
.wefik-tooltip-box {
  position: absolute; z-index: 9000; pointer-events: none;
  padding: 0.4rem 0.75rem; border-radius: 0.5rem; max-width: 18rem;
  background: #111; color: #f5f5f5; font-size: 0.8125rem; line-height: 1.4;
  white-space: normal; word-break: break-word;
  box-shadow: 0 4px 14px rgb(0 0 0 / 0.25);
  transform-origin: var(--tooltip-origin, center bottom);
  transform: scale(0.85) translateY(var(--tooltip-offset, 4px));
  opacity: 0; transition: none;
}
.dark .wefik-tooltip-box {
  background: #2a2a2a; color: #f0f0f0; border: 1px solid #3a3a3a;
}
.wefik-tooltip-box[data-side="top"] { --tooltip-origin: center bottom; --tooltip-offset: 4px; bottom: calc(100% + 6px); left: 50%; transform-origin: center bottom; }
.wefik-tooltip-box[data-side="bottom"] { --tooltip-origin: center top; --tooltip-offset: -4px; top: calc(100% + 6px); left: 50%; transform-origin: center top; }
.wefik-tooltip-box[data-side="left"] { --tooltip-origin: right center; --tooltip-offset: 0; right: calc(100% + 6px); top: 50%; transform-origin: right center; }
.wefik-tooltip-box[data-side="right"] { --tooltip-origin: left center; --tooltip-offset: 0; left: calc(100% + 6px); top: 50%; transform-origin: left center; }
.wefik-tooltip-box[data-side="top"], .wefik-tooltip-box[data-side="bottom"] { translate: -50% 0; }
.wefik-tooltip-box[data-side="left"], .wefik-tooltip-box[data-side="right"] { translate: 0 -50%; }
.wefik-tooltip-box[data-visible="true"] {
  transform: scale(1) translateY(0);
  opacity: 1;
  transition: transform 0.28s cubic-bezier(0.34, 1.56, 0.64, 1), opacity 0.18s;
}
.wefik-tooltip-arrow {
  position: absolute; width: 8px; height: 5px; overflow: hidden;
}
.wefik-tooltip-arrow[data-side="top"] { top: 100%; left: 50%; translate: -50% 0; }
.wefik-tooltip-arrow[data-side="bottom"] { bottom: 100%; left: 50%; translate: -50% 0; transform: rotate(180deg); }
.wefik-tooltip-arrow[data-side="left"] { left: 100%; top: 50%; translate: 0 -50%; transform: rotate(90deg); }
.wefik-tooltip-arrow[data-side="right"] { right: 100%; top: 50%; translate: 0 -50%; transform: rotate(-90deg); }
.wefik-tooltip-arrow svg { display: block; }
@media (prefers-reduced-motion: reduce) {
  .wefik-tooltip-box { transition: opacity 0.12s !important; transform: none !important; }
}
`

type Side = 'top' | 'bottom' | 'left' | 'right'

// Group context: group members share one open delay so moving between triggers feels instant.
const GroupContext = createContext<{
  hasOpen: boolean
  setHasOpen: (v: boolean) => void
} | null>(null)

export function TooltipGroup({ children }: { children: React.ReactNode }) {
  const [hasOpen, setHasOpen] = useState(false)
  return <GroupContext.Provider value={{ hasOpen, setHasOpen }}>{children}</GroupContext.Provider>
}

export type SpringTooltipProps = {
  /** The tooltip text. */
  content: React.ReactNode
  /** Which side to prefer. The tooltip flips if there is not enough room. */
  side?: Side
  /** Milliseconds before the tooltip appears. 0 is instant. */
  delay?: number
  /** What it belongs to: a button, a link or anything that takes focus. */
  children: React.ReactElement<React.HTMLAttributes<HTMLElement>>
  className?: string
}

export function SpringTooltip({ content, side = 'top', delay = 300, children, className }: SpringTooltipProps) {
  const id = useId()
  const [visible, setVisible] = useState(false)
  const [actualSide, setActualSide] = useState<Side>(side)
  const triggerRef = useRef<HTMLSpanElement>(null)
  const boxRef = useRef<HTMLDivElement>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const group = useContext(GroupContext)

  const computeSide = useCallback(() => {
    if (!triggerRef.current || !boxRef.current) return
    const tr = triggerRef.current.getBoundingClientRect()
    const vw = window.innerWidth
    const vh = window.innerHeight
    const bw = boxRef.current.offsetWidth
    const bh = boxRef.current.offsetHeight

    const fits: Record<Side, boolean> = {
      top: tr.top >= bh + 10,
      bottom: vh - tr.bottom >= bh + 10,
      left: tr.left >= bw + 10,
      right: vw - tr.right >= bw + 10,
    }
    if (fits[side]) { setActualSide(side); return }
    const fallback: Side[] = ['top', 'bottom', 'left', 'right']
    setActualSide(fallback.find((s) => fits[s]) ?? side)
  }, [side])

  const open = useCallback(() => {
    clearTimeout(timer.current)
    const d = group?.hasOpen ? 0 : delay
    timer.current = setTimeout(() => {
      setVisible(true)
      group?.setHasOpen(true)
      requestAnimationFrame(computeSide)
    }, d)
  }, [delay, group, computeSide])

  const close = useCallback(() => {
    clearTimeout(timer.current)
    setVisible(false)
    group?.setHasOpen(false)
  }, [group])

  useEffect(() => () => clearTimeout(timer.current), [])

  // Escape closes
  useEffect(() => {
    if (!visible) return
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') close() }
    document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [visible, close])

  const trigger = cloneElement(children, {
    'aria-describedby': [children.props['aria-describedby'], visible && id].filter(Boolean).join(' ') || undefined,
  })

  return (
    <>
      <style href="wefik-spring-tooltip" precedence="default">{CSS}</style>
      <span ref={triggerRef} data-slot="spring-tooltip" className={cn('wefik-tooltip-wrap', className)} onMouseEnter={open} onMouseLeave={close} onFocus={open} onBlur={close}>
        {trigger}
        <span
          id={id}
          ref={boxRef}
          role="tooltip"
          className="wefik-tooltip-box"
          data-side={actualSide}
          data-visible={visible.toString()}
        >
          {content}
          <span className="wefik-tooltip-arrow" data-side={actualSide} aria-hidden="true">
            <svg width="8" height="5" viewBox="0 0 8 5">
              <path d="M4 5L0 0h8z" fill="#111" />
            </svg>
          </span>
        </span>
      </span>
    </>
  )
}
