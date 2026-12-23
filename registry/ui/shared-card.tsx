'use client'

import {
  type ReactNode,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react'
import { animate, prefersReducedMotion } from '@/lib/wefik/wasp'
import { cn } from '@/lib/utils'

interface SharedCardContextValue {
  expanded: string | null
  expand: (id: string, rect: DOMRect) => void
  collapse: () => void
}

const SharedCardCtx = createContext<SharedCardContextValue>({
  expanded: null,
  expand: () => {},
  collapse: () => {},
})

export type SharedCardGridProps = React.HTMLAttributes<HTMLDivElement> & { children: ReactNode }

/**
 * Container that manages the FLIP expansion state for child SharedCard components.
 */
export function SharedCardGrid({ children, className, ...props }: SharedCardGridProps) {
  const [expanded, setExpanded] = useState<string | null>(null)

  const expand = useCallback((id: string) => {
    setExpanded(id)
  }, [])

  const collapse = useCallback(() => setExpanded(null), [])

  // Close on Escape
  useEffect(() => {
    if (!expanded) return
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') collapse() }
    document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [expanded, collapse])

  return (
    <SharedCardCtx.Provider value={{ expanded, expand, collapse }}>
      <div {...props} className={cn('relative', className)}>
        {children}

        {/* Backdrop */}
        {expanded && (
          <button
            type="button"
            aria-label="Close"
            className="fixed inset-0 z-40 bg-black/50"
            onClick={collapse}
          />
        )}
      </div>
    </SharedCardCtx.Provider>
  )
}

export type SharedCardProps = React.HTMLAttributes<HTMLDivElement> & {
  /** Unique id for this card. */
  cardId: string
  /** Content shown in both the grid tile and the expanded detail view. */
  children: ReactNode
  /** Content shown only in the expanded detail view. */
  detail?: ReactNode
}

/**
 * A grid card that expands into a detail view with a FLIP animation and returns on close.
 */
export function SharedCard({ cardId, children, detail, className, style, onClick, onKeyDown, ...props }: SharedCardProps) {
  const { expanded, expand, collapse } = useContext(SharedCardCtx)
  const tileRef = useRef<HTMLDivElement | null>(null)
  const detailRef = useRef<HTMLDivElement | null>(null)
  const isExpanded = expanded === cardId

  const handleOpen = useCallback(() => {
    const rect = tileRef.current?.getBoundingClientRect()
    if (rect) expand(cardId, rect)
  }, [cardId, expand])

  // Animate the detail panel in after mount
  useEffect(() => {
    const el = detailRef.current
    if (!el || !isExpanded) return
    if (prefersReducedMotion()) return

    el.style.opacity = '0'
    el.style.transform = 'scale(0.95)'
    animate(el, { opacity: [0, 1], transform: ['scale(0.95)', 'scale(1)'] }, {
      duration: 0.3,
      ease: 'outQuint',
    })
  }, [isExpanded])

  // Bring focus into the detail panel for keyboard users
  useEffect(() => {
    if (isExpanded) {
      detailRef.current?.focus()
    }
  }, [isExpanded])

  return (
    <>
      {/* Tile in the grid */}
      <div
        {...props}
        ref={tileRef}
        data-slot="shared-card"
        className={cn('cursor-pointer rounded-2xl transition-opacity', isExpanded && 'opacity-30', className)}
        style={style}
        role="button"
        tabIndex={0}
        aria-expanded={isExpanded}
        onClick={(e) => { handleOpen(); onClick?.(e) }}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); handleOpen() }
          onKeyDown?.(e)
        }}
      >
        {children}
      </div>

      {/* Expanded detail */}
      {isExpanded && (
        <div
          ref={detailRef}
          className="fixed inset-4 z-50 overflow-y-auto rounded-3xl bg-white p-8 shadow-2xl dark:bg-neutral-900 md:inset-8 lg:inset-16"
          role="dialog"
          aria-modal="true"
          tabIndex={-1}
          style={{ outline: 'none' }}
        >
          <button
            type="button"
            aria-label="Close"
            className="absolute right-5 top-5 flex h-9 w-9 items-center justify-center rounded-full bg-neutral-100 text-neutral-600 dark:text-neutral-400 hover:bg-neutral-200 dark:bg-neutral-800 dark:hover:bg-neutral-700"
            onClick={collapse}
          >
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
              <path d="M1 1l12 12M13 1L1 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </button>
          {children}
          {detail}
        </div>
      )}
    </>
  )
}
