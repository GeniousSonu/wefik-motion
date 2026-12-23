'use client'

import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'

const CSS = `
.wefik-toast-region {
  position: fixed; bottom: 1rem; right: 1rem; z-index: 9999;
  display: flex; flex-direction: column-reverse; gap: 0.5rem;
  width: min(calc(100vw - 2rem), 24rem); pointer-events: none;
}
.wefik-toast {
  pointer-events: auto; display: flex; align-items: flex-start; gap: 0.75rem;
  padding: 0.875rem 1rem; border-radius: 0.75rem;
  background: #fff; border: 1px solid #e5e7eb;
  box-shadow: 0 4px 16px rgb(0 0 0 / 0.08), 0 1px 3px rgb(0 0 0 / 0.06);
  transform: translateY(0) scale(1); opacity: 1;
  transition: transform 0.32s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.22s;
  will-change: transform, opacity; cursor: default; touch-action: pan-y;
}
.dark .wefik-toast {
  background: #1c1c1c; border-color: #333;
  box-shadow: 0 4px 16px rgb(0 0 0 / 0.4), 0 1px 3px rgb(0 0 0 / 0.3);
}
.wefik-toast[data-state="entering"] { transform: translateX(calc(100% + 1rem)); opacity: 0; }
.wefik-toast[data-state="leaving"] { transform: translateX(calc(100% + 1rem)); opacity: 0; }
.wefik-toast-icon { flex: none; width: 1.125rem; height: 1.125rem; margin-top: 0.1rem; }
.wefik-toast-body { flex: 1; min-width: 0; }
.wefik-toast-title { font-size: 0.875rem; font-weight: 600; line-height: 1.4; color: #111; }
.dark .wefik-toast-title { color: #f5f5f5; }
.wefik-toast-desc { font-size: 0.8125rem; color: #6b7280; margin-top: 0.1rem; line-height: 1.4; }
.dark .wefik-toast-desc { color: #9ca3af; }
.wefik-toast-close {
  flex: none; padding: 0.25rem; margin: -0.25rem; border-radius: 0.375rem; border: none;
  background: transparent; cursor: pointer; color: #9ca3af; display: flex; align-items: center;
  transition: color 0.15s, background-color 0.15s;
}
.wefik-toast-close:hover { color: #374151; background: #f3f4f6; }
.dark .wefik-toast-close:hover { color: #e5e7eb; background: #2a2a2a; }
.wefik-toast-close:focus-visible { outline: 2px solid #3b82f6; outline-offset: 1px; }
.wefik-toast-progress {
  position: absolute; bottom: 0; left: 0; right: 0; height: 2px;
  background: currentColor; border-radius: 0 0 0.75rem 0.75rem; opacity: 0.3;
  transform-origin: left; transition: transform linear;
}
.wefik-toast[data-kind="success"] { --toast-color: #16a34a; border-left: 3px solid var(--toast-color); }
.wefik-toast[data-kind="error"] { --toast-color: #dc2626; border-left: 3px solid var(--toast-color); }
.wefik-toast[data-kind="warning"] { --toast-color: #d97706; border-left: 3px solid var(--toast-color); }
.wefik-toast[data-kind="info"] { --toast-color: #2563eb; border-left: 3px solid var(--toast-color); }
.wefik-toast .wefik-toast-progress { background: var(--toast-color, #6b7280); }
@media (prefers-reduced-motion: reduce) {
  .wefik-toast { transition: opacity 0.15s; }
  .wefik-toast[data-state="entering"] { transform: none; }
  .wefik-toast[data-state="leaving"] { transform: none; }
}
@media (max-width: 480px) {
  .wefik-toast-region { left: 1rem; right: 1rem; bottom: 1rem; }
}
`

export type ToastKind = 'default' | 'success' | 'error' | 'warning' | 'info'

export interface ToastOptions {
  title: string
  description?: string
  kind?: ToastKind
  /** Milliseconds before it auto-dismisses. 0 = never. */
  duration?: number
}

interface ToastItem extends ToastOptions {
  id: string
  state: 'entering' | 'visible' | 'leaving'
}

interface ToastContextValue {
  add: (options: ToastOptions) => string
  remove: (id: string) => void
}

const ToastContext = createContext<ToastContextValue | null>(null)

const ICONS: Record<ToastKind, React.ReactNode> = {
  default: null,
  success: (
    <svg className="wefik-toast-icon" viewBox="0 0 20 20" fill="none" stroke="#16a34a" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <circle cx="10" cy="10" r="8" />
      <polyline points="6.5,10 9,12.5 13.5,8" />
    </svg>
  ),
  error: (
    <svg className="wefik-toast-icon" viewBox="0 0 20 20" fill="none" stroke="#dc2626" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <circle cx="10" cy="10" r="8" />
      <line x1="8" y1="8" x2="12" y2="12" /><line x1="12" y1="8" x2="8" y2="12" />
    </svg>
  ),
  warning: (
    <svg className="wefik-toast-icon" viewBox="0 0 20 20" fill="none" stroke="#d97706" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <path d="M9.1 3.5L2.5 15a1 1 0 0 0 .9 1.5h13.2a1 1 0 0 0 .9-1.5L10.9 3.5a1 1 0 0 0-1.8 0z" />
      <line x1="10" y1="8" x2="10" y2="11.5" /><circle cx="10" cy="13.5" r="0.5" fill="#d97706" />
    </svg>
  ),
  info: (
    <svg className="wefik-toast-icon" viewBox="0 0 20 20" fill="none" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <circle cx="10" cy="10" r="8" />
      <line x1="10" y1="9" x2="10" y2="14" /><circle cx="10" cy="6.5" r="0.5" fill="#2563eb" />
    </svg>
  ),
}

function Toast({ item, onRemove }: { item: ToastItem; onRemove: (id: string) => void }) {
  const progressRef = useRef<HTMLDivElement>(null)
  const hovered = useRef(false)
  const remaining = useRef(item.duration ?? 4000)
  const startedAt = useRef(0)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  const start = useCallback(() => {
    if (!item.duration) return
    startedAt.current = Date.now()
    timer.current = setTimeout(() => onRemove(item.id), remaining.current)
    if (progressRef.current) {
      progressRef.current.style.transition = `transform ${remaining.current}ms linear`
      progressRef.current.style.transform = 'scaleX(0)'
    }
  }, [item.id, item.duration, onRemove])

  const pause = useCallback(() => {
    clearTimeout(timer.current)
    remaining.current -= Date.now() - startedAt.current
    if (progressRef.current) {
      progressRef.current.style.transition = 'none'
      progressRef.current.style.transform = `scaleX(${remaining.current / (item.duration ?? 4000)})`
    }
  }, [item.duration])

  useEffect(() => {
    if (item.state === 'visible' && item.duration) start()
    return () => clearTimeout(timer.current)
  }, [item.state, start, item.duration])

  const handlePointerEnter = () => { hovered.current = true; pause() }
  const handlePointerLeave = () => { hovered.current = false; start() }
  const handleFocus = () => { if (!hovered.current) pause() }
  const handleBlur = () => { if (!hovered.current) start() }

  // Swipe to dismiss
  const startX = useRef(0)
  const handleTouchStart = (e: React.TouchEvent) => { startX.current = e.touches[0].clientX }
  const handleTouchEnd = (e: React.TouchEvent) => {
    if (e.changedTouches[0].clientX - startX.current > 60) onRemove(item.id)
  }

  return (
    <div
      role="status"
      aria-live="polite"
      aria-atomic="true"
      className="wefik-toast"
      data-kind={item.kind ?? 'default'}
      data-state={item.state}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      onFocus={handleFocus}
      onBlur={handleBlur}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      style={{ position: 'relative', overflow: 'hidden' }}
    >
      {ICONS[item.kind ?? 'default']}
      <div className="wefik-toast-body">
        <p className="wefik-toast-title">{item.title}</p>
        {item.description && <p className="wefik-toast-desc">{item.description}</p>}
      </div>
      <button className="wefik-toast-close" onClick={() => onRemove(item.id)} aria-label="Dismiss notification">
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          <line x1="2" y1="2" x2="12" y2="12" /><line x1="12" y1="2" x2="2" y2="12" />
        </svg>
      </button>
      {!!item.duration && (
        <div ref={progressRef} className="wefik-toast-progress" style={{ transform: 'scaleX(1)' }} aria-hidden="true" />
      )}
    </div>
  )
}

export function ToastProvider({ children, max = 5 }: { children: React.ReactNode; max?: number }) {
  const [toasts, setToasts] = useState<ToastItem[]>([])

  const remove = useCallback((id: string) => {
    setToasts((prev) => prev.map((t) => t.id === id ? { ...t, state: 'leaving' as const } : t))
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 350)
  }, [])

  const add = useCallback((options: ToastOptions): string => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
    const item: ToastItem = { ...options, id, state: 'entering' }
    setToasts((prev) => [...prev.slice(-(max - 1)), item])
    requestAnimationFrame(() => requestAnimationFrame(() =>
      setToasts((prev) => prev.map((t) => t.id === id ? { ...t, state: 'visible' } : t))
    ))
    return id
  }, [max])

  return (
    <ToastContext.Provider value={{ add, remove }}>
      <style href="wefik-toast-stack" precedence="default">{CSS}</style>
      {children}
      <div
        className="wefik-toast-region"
        aria-label="Notifications"
        role="region"
        aria-live="polite"
      >
        {toasts.map((item) => (
          <Toast key={item.id} item={item} onRemove={remove} />
        ))}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast() {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast must be used inside <ToastProvider>')
  return ctx
}
