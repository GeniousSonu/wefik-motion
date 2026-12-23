'use client'

import { useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/utils'

const styleId = 'wefik-swipe-row-style'
const CSS = `
.wefik-swrow-wrap { position: relative; overflow: hidden; border-radius: 0.75rem; }
.wefik-swrow-actions {
  position: absolute; inset-block: 0; right: 0; display: flex; align-items: stretch;
}
.wefik-swrow-action-btn {
  display: flex; align-items: center; justify-content: center;
  flex-direction: column; gap: 0.25rem; padding: 0 1.25rem; min-width: 72px;
  border: none; cursor: pointer; font-size: 0.75rem; font-weight: 500;
}
.wefik-swrow-row {
  display: flex; align-items: center; gap: 0.875rem;
  padding: 0.875rem 1rem; background: #fff; border: 1px solid #e5e7eb; border-radius: 0.75rem;
  transition: transform 0.3s cubic-bezier(0.22, 1, 0.36, 1);
  touch-action: pan-y; user-select: none; will-change: transform; min-height: 56px;
}
.dark .wefik-swrow-row { background: #1c1c1c; border-color: #333; }
.wefik-swrow-content { flex: 1; min-width: 0; }
.wefik-swrow-title { font-size: 0.9rem; font-weight: 500; color: #111; }
.dark .wefik-swrow-title { color: #f0f0f0; }
.wefik-swrow-desc { font-size: 0.8rem; color: #6b7280; }
.wefik-swrow-fallback { display: flex; gap: 0.5rem; }
.wefik-swrow-fallback-btn {
  font-size: 0.75rem; padding: 0.25rem 0.6rem; border-radius: 0.4rem; border: 1px solid #e5e7eb;
  background: transparent; cursor: pointer; color: #374151;
  transition: background-color 0.1s; white-space: nowrap;
}
.wefik-swrow-fallback-btn:hover { background: #f3f4f6; }
.dark .wefik-swrow-fallback-btn { border-color: #3f3f46; color: #d4d4d8; }
.dark .wefik-swrow-fallback-btn:hover { background: #27272a; }
/* At narrow widths hide text fallback buttons, show compact "more" toggle */
.wefik-swrow-more { display: none; }
@media (max-width: 400px) {
  .wefik-swrow-fallback { display: none; }
  .wefik-swrow-more { display: flex; align-items: center; justify-content: center; width: 2rem; height: 2rem; border-radius: 0.4rem; border: 1px solid #e5e7eb; background: transparent; cursor: pointer; color: #6b7280; font-size: 1.1rem; flex-shrink: 0; }
  .dark .wefik-swrow-more { border-color: #3f3f46; }
}
@media (prefers-reduced-motion: reduce) { .wefik-swrow-row { transition: none; } }
`

export interface SwipeAction {
  label: string
  icon?: React.ReactNode
  /** Background colour of the action button. */
  background?: string
  /** Text/icon colour. */
  color?: string
  onClick: () => void
}

export type SwipeRowProps = {
  children: React.ReactNode
  /** Actions revealed by swiping left (or via fallback buttons on non-touch). */
  actions?: SwipeAction[]
  className?: string
}

export function SwipeRow({ children, actions = [], className }: SwipeRowProps) {
  const [offset, setOffset] = useState(0)
  const [revealed, setRevealed] = useState(false)
  const startX = useRef(0)
  const actionsW = actions.length * 72

  useEffect(() => {
    if (document.getElementById(styleId)) return
    const el = document.createElement('style'); el.id = styleId; el.textContent = CSS
    document.head.appendChild(el)
  }, [])

  const reveal = () => { setOffset(-actionsW); setRevealed(true) }
  const reset = () => { setOffset(0); setRevealed(false) }

  const onTouchStart = (e: React.TouchEvent) => { startX.current = e.touches[0].clientX }
  const onTouchMove = (e: React.TouchEvent) => {
    const dx = e.touches[0].clientX - startX.current
    const base = revealed ? -actionsW : 0
    setOffset(Math.min(0, Math.max(-actionsW, base + dx)))
  }
  const onTouchEnd = () => {
    if (offset < -actionsW / 2) reveal(); else reset()
  }

  return (
    <div className={cn('wefik-swrow-wrap', className)} data-slot="swipe-row">
      {actionsW > 0 && (
        <div className="wefik-swrow-actions" aria-hidden="true">
          {actions.map((action, i) => (
            <button
              key={i}
              className="wefik-swrow-action-btn"
              style={{ background: action.background ?? '#ef4444', color: action.color ?? '#fff' }}
              tabIndex={-1}
            >
              {action.icon && <span>{action.icon}</span>}
              <span>{action.label}</span>
            </button>
          ))}
        </div>
      )}
      <div
        className="wefik-swrow-row"
        style={{ transform: `translateX(${offset}px)` }}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
      >
        <div className="wefik-swrow-content">{children}</div>
        {/* Keyboard/mouse accessible fallback buttons (hidden at narrow widths) */}
        {actions.length > 0 && (
          <>
            <div className="wefik-swrow-fallback">
              {actions.map((action, i) => (
                <button
                  key={i}
                  className="wefik-swrow-fallback-btn"
                  onClick={() => action.onClick()}
                >
                  {action.icon && <span aria-hidden="true">{action.icon}</span>}
                  {action.label}
                </button>
              ))}
            </div>
            {/* Compact toggle for narrow viewports */}
            <button
              className="wefik-swrow-more"
              aria-label={revealed ? 'Hide actions' : 'Show actions'}
              onClick={revealed ? reset : reveal}
            >
              {revealed ? '×' : '···'}
            </button>
          </>
        )}
      </div>
    </div>
  )
}
