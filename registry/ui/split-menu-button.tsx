'use client'

import { useEffect, useId, useRef, useState, type ComponentProps } from 'react'
import { cn } from '@/lib/utils'

const css = `
.wefik-smb-wrap { position: relative; display: inline-flex; }
.wefik-smb-main { display: inline-flex; align-items: center; justify-content: center; gap: 0.5em; font-weight: 500; white-space: nowrap; cursor: pointer;
  border-radius: 10px 0 0 10px; border-right: 1px solid rgba(255,255,255,0.15); }
.wefik-smb-toggle { display: inline-flex; align-items: center; justify-content: center; cursor: pointer; border-radius: 0 10px 10px 0; }
.wefik-smb-main:disabled, .wefik-smb-toggle:disabled { cursor: not-allowed; opacity: 0.45; }
.wefik-smb-main:focus-visible, .wefik-smb-toggle:focus-visible { outline: 2px solid currentColor; outline-offset: 2px; }
.wefik-smb-main:active, .wefik-smb-toggle:active { opacity: 0.85; }
.wefik-smb-chevron { transition: transform 0.2s ease; }
.wefik-smb-toggle[aria-expanded="true"] .wefik-smb-chevron { transform: rotate(180deg); }
.wefik-smb-menu { position: absolute; top: calc(100% + 4px); right: 0; min-width: 160px; background: white; dark:background: #1a1a1a;
  border: 1px solid #e5e7eb; border-radius: 10px; box-shadow: 0 8px 24px rgba(0,0,0,0.1); padding: 4px; z-index: 50;
  animation: wefik-smb-in 0.15s ease; }
.dark .wefik-smb-menu { background: #18181b; border-color: #3f3f46; }
@keyframes wefik-smb-in { from { opacity: 0; transform: translateY(-6px) scale(0.98); } to { opacity: 1; transform: none; } }
.wefik-smb-item { display: flex; align-items: center; gap: 0.5em; width: 100%; text-align: left; padding: 0.5em 0.75em;
  border-radius: 7px; cursor: pointer; font-size: 0.875rem; color: #171717; background: none; border: none;
  transition: background-color 0.1s ease; }
.dark .wefik-smb-item { color: #f5f5f5; }
.wefik-smb-item:hover, .wefik-smb-item:focus-visible { background: #f4f4f5; outline: none; }
.dark .wefik-smb-item:hover, .dark .wefik-smb-item:focus-visible { background: #27272a; }
@media (prefers-reduced-motion: reduce) { .wefik-smb-menu { animation: none; } .wefik-smb-chevron { transition: none; } }
`

export interface SplitMenuOption {
  label: string
  onClick: () => void
}

export type SplitMenuButtonProps = Omit<ComponentProps<'button'>, 'children'> & {
  /** Label for the primary action button. */
  children: string
  /** Alternative actions in the dropdown. */
  options?: SplitMenuOption[]
  size?: 'sm' | 'md' | 'lg'
}

const sizes = {
  sm: { main: 'h-9 px-4 text-xs', toggle: 'h-9 w-8' },
  md: { main: 'h-10 px-5 text-sm', toggle: 'h-10 w-10' },
  lg: { main: 'h-12 px-6 text-base', toggle: 'h-12 w-11' },
}

const base = 'bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-900'

export function SplitMenuButton({
  children,
  options = [],
  size = 'md',
  className,
  style,
  disabled,
  onClick,
  type = 'button',
  ...props
}: SplitMenuButtonProps) {
  const [open, setOpen] = useState(false)
  const menuId = useId()
  const wrapRef = useRef<HTMLDivElement>(null)
  const firstItemRef = useRef<HTMLButtonElement>(null)

  // Close on outside click / Escape
  useEffect(() => {
    if (!open) return
    const close = (e: MouseEvent | TouchEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false)
    }
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    document.addEventListener('pointerdown', close)
    document.addEventListener('keydown', esc)
    return () => { document.removeEventListener('pointerdown', close); document.removeEventListener('keydown', esc) }
  }, [open])

  // Focus first item when opened with keyboard
  useEffect(() => {
    if (open) requestAnimationFrame(() => firstItemRef.current?.focus())
  }, [open])

  const { main, toggle } = sizes[size]

  return (
    <>
      <style href="wefik-split-menu-button" precedence="default">{css}</style>
      <div ref={wrapRef} className={cn('wefik-smb-wrap', className)} style={style}>
        <button {...props} type={type} disabled={disabled} className={cn('wefik-smb-main', base, main)} onClick={onClick}>
          {children}
        </button>
        <button
          type="button"
          disabled={disabled}
          aria-haspopup="true"
          aria-expanded={open}
          aria-controls={menuId}
          aria-label="More options"
          className={cn('wefik-smb-toggle', base, toggle)}
          onClick={() => setOpen((o) => !o)}
        >
          <svg className="wefik-smb-chevron" width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round">
            <path d="M2 4l4 4 4-4" />
          </svg>
        </button>
        {open && options.length > 0 && (
          <div id={menuId} role="menu" className="wefik-smb-menu">
            {options.map((opt, i) => (
              <button
                key={i}
                ref={i === 0 ? firstItemRef : undefined}
                role="menuitem"
                type="button"
                className="wefik-smb-item"
                onClick={() => { opt.onClick(); setOpen(false) }}
                onKeyDown={(e) => {
                  const items = wrapRef.current?.querySelectorAll<HTMLButtonElement>('[role="menuitem"]') ?? []
                  if (e.key === 'ArrowDown') { e.preventDefault(); (items[i + 1] ?? items[0])?.focus() }
                  if (e.key === 'ArrowUp') { e.preventDefault(); (items[i - 1] ?? items[items.length - 1])?.focus() }
                }}
              >
                {opt.label}
              </button>
            ))}
          </div>
        )}
      </div>
    </>
  )
}
