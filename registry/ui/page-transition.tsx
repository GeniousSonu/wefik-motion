'use client'

import { type ReactNode, useCallback } from 'react'
import { pageTransition } from '@/hooks/wefik/use-wasp'
import type { PageLook } from '@/lib/wefik/wasp-page'
import { cn } from '@/lib/utils'

export type PageTransitionProps = React.HTMLAttributes<HTMLButtonElement> & {
  /** The look to use. */
  look?: PageLook
  /** Duration in seconds. */
  duration?: number
  /**
   * Called inside the transition. Trigger a route change or state update here.
   * Receives the click event's coordinates so `iris` opens from the button.
   */
  onNavigate: (from: { x: number; y: number }) => void | Promise<void>
  children: ReactNode
  /** Render as an anchor tag instead. */
  asLink?: boolean
  href?: string
}

/**
 * Wraps a button (or link) in a WASP page transition.
 * Any look — fade, slide, lift, zoom, wipe, iris, diagonal, shutter — can be applied.
 * Falls back gracefully when View Transitions are not supported.
 */
export function PageTransition({
  look = 'fade',
  duration = 0.7,
  onNavigate,
  asLink,
  href,
  className,
  children,
  onClick,
  ...props
}: PageTransitionProps) {
  const handleClick = useCallback(
    (e: React.MouseEvent<HTMLButtonElement>) => {
      onClick?.(e)
      const from = { x: e.clientX, y: e.clientY }
      pageTransition(() => onNavigate(from), { look, duration, from })
    },
    [look, duration, onNavigate, onClick],
  )

  if (asLink) {
    return (
      <a
        href={href}
        className={className}
        onClick={(e) => {
          if (href) e.preventDefault()
          const from = { x: e.clientX, y: e.clientY }
          pageTransition(() => onNavigate(from), { look, duration, from })
        }}
      >
        {children}
      </a>
    )
  }

  return (
    <button
      {...props}
      type="button"
      className={cn('cursor-pointer', className)}
      onClick={handleClick}
    >
      {children}
    </button>
  )
}
