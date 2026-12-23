'use client'

import { type ReactNode, useCallback, useRef } from 'react'
import { pageTransition } from '@/hooks/wefik/use-wasp'
import { cn } from '@/lib/utils'

export type ThemeWipeProps = Omit<React.HTMLAttributes<HTMLButtonElement>, 'children'> & {
  /** Current theme. The component does not manage theme — your app does. */
  theme: 'light' | 'dark'
  /** Called with the new theme. Apply it in your state/context here. */
  onThemeChange: (theme: 'light' | 'dark') => void
  /** Label shown inside the button. If omitted a simple sun/moon icon is used. */
  children?: ReactNode
}

/**
 * A theme toggle that uses pageTransition iris to wipe the page from the button to dark/light.
 * Fully controlled: pass `theme` and `onThemeChange` — this component never touches the DOM directly.
 */
export function ThemeWipe({ theme, onThemeChange, children, className, onClick, ...props }: ThemeWipeProps) {
  const btnRef = useRef<HTMLButtonElement | null>(null)

  const toggle = useCallback((e: React.MouseEvent<HTMLButtonElement>) => {
    onClick?.(e)
    const btn = btnRef.current
    const rect = btn?.getBoundingClientRect()
    const from = rect
      ? { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }
      : { x: window.innerWidth / 2, y: window.innerHeight / 2 }

    pageTransition(() => onThemeChange(theme === 'light' ? 'dark' : 'light'), {
      look: 'iris',
      duration: 0.6,
      from,
    })
  }, [theme, onThemeChange, onClick])

  const isDark = theme === 'dark'

  return (
    <button
      {...props}
      ref={btnRef}
      type="button"
      aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
      className={cn(
        'inline-flex h-9 w-9 items-center justify-center rounded-full border border-neutral-200 bg-white text-neutral-700 transition-colors hover:bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:bg-neutral-800',
        className,
      )}
      onClick={toggle}
    >
      {children ?? (isDark ? (
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <circle cx="8" cy="8" r="3" stroke="currentColor" strokeWidth="1.5" />
          <path d="M8 1v1.5M8 13.5V15M15 8h-1.5M2.5 8H1M12.95 3.05l-1.06 1.06M4.11 11.89l-1.06 1.06M12.95 12.95l-1.06-1.06M4.11 4.11l-1.06-1.06" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      ) : (
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <path d="M8 2a6 6 0 1 0 6 6 4.5 4.5 0 0 1-6-6Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
        </svg>
      ))}
    </button>
  )
}
