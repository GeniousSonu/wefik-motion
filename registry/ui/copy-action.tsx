'use client'

import { useEffect, useRef, useState, type ComponentProps } from 'react'
import { cn } from '@/lib/utils'

const css = `
.wefik-copy-btn { display: inline-flex; align-items: center; justify-content: center; gap: 0.4em; cursor: pointer; font-weight: 500; white-space: nowrap; }
.wefik-copy-btn:disabled { cursor: not-allowed; opacity: 0.45; }
.wefik-copy-btn:focus-visible { outline: 2px solid currentColor; outline-offset: 2px; }
.wefik-copy-icon { position: relative; width: 1.1em; height: 1.1em; flex: none; }
.wefik-copy-icon svg { position: absolute; inset: 0; transition: opacity 0.25s ease, transform 0.25s ease; }
.wefik-copy-icon .wefik-copy-check { opacity: 0; transform: scale(0.5); }
.wefik-copy-btn[data-copied="true"] .wefik-copy-icon .wefik-copy-default { opacity: 0; transform: scale(0.5); }
.wefik-copy-btn[data-copied="true"] .wefik-copy-icon .wefik-copy-check { opacity: 1; transform: scale(1); }
@media (prefers-reduced-motion: reduce) { .wefik-copy-icon svg { transition: none; } }
`

const sizes = {
  sm: 'h-8 px-3 text-xs rounded-lg',
  md: 'h-9 px-4 text-sm rounded-xl',
  lg: 'h-10 px-5 text-base rounded-xl',
}

const themes = {
  outline: 'border border-neutral-200 dark:border-neutral-700 bg-transparent text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800',
  ghost: 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white',
  solid: 'bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-900',
}

export type CopyActionProps = Omit<ComponentProps<'button'>, 'children'> & {
  /** The text to copy to the clipboard. */
  text: string
  /** Label while idle. */
  label?: string
  /** Label after copying. */
  copiedLabel?: string
  /** Milliseconds to show the copied state. */
  resetAfter?: number
  size?: keyof typeof sizes
  theme?: keyof typeof themes
  /** Hide the text label, showing only the icon. */
  iconOnly?: boolean
}

export function CopyAction({
  text,
  label = 'Copy',
  copiedLabel = 'Copied',
  resetAfter = 1800,
  size = 'md',
  theme = 'outline',
  iconOnly = false,
  className,
  style,
  disabled,
  type = 'button',
  onClick,
  ...props
}: CopyActionProps) {
  const [copied, setCopied] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  useEffect(() => () => clearTimeout(timer.current), [])

  const copy = async (event: React.MouseEvent<HTMLButtonElement>) => {
    onClick?.(event)
    if (copied || event.defaultPrevented) return
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      // Fallback for environments without clipboard API
      const el = document.createElement('textarea')
      el.value = text
      el.style.cssText = 'position:fixed;opacity:0'
      document.body.append(el)
      el.select()
      document.execCommand('copy')
      el.remove()
    }
    setCopied(true)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setCopied(false), resetAfter)
  }

  return (
    <>
      <style href="wefik-copy-action" precedence="default">{css}</style>
      <div role="status" aria-live="polite" className="sr-only">{copied ? copiedLabel : ''}</div>
      <button
        {...props}
        type={type}
        disabled={disabled}
        data-slot="copy-action"
        data-copied={copied}
        aria-label={iconOnly ? (copied ? copiedLabel : label) : undefined}
        className={cn('wefik-copy-btn', sizes[size], themes[theme], className)}
        style={style}
        onClick={copy}
      >
        <span className="wefik-copy-icon">
          {/* Default: two overlapping squares */}
          <svg className="wefik-copy-default" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
          </svg>
          {/* Tick on success */}
          <svg className="wefik-copy-check" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M20 6L9 17l-5-5" />
          </svg>
        </span>
        {!iconOnly && <span>{copied ? copiedLabel : label}</span>}
      </button>
    </>
  )
}
