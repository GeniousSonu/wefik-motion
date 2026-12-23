'use client'

import {
  type ReactNode,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import { animate, prefersReducedMotion } from '@/lib/wefik/wasp'
import { cn } from '@/lib/utils'

export type ViewSwitchDirection = 'left' | 'right' | 'up' | 'down' | 'auto'

export type ViewSwitchProps = Omit<React.HTMLAttributes<HTMLDivElement>, 'children'> & {
  /** The key of the currently active view. When it changes the transition plays. */
  activeKey: string | number
  children: ReactNode
  /** Direction the new view enters from. 'auto' picks left/right based on key order. */
  direction?: ViewSwitchDirection
  /** Duration in seconds. */
  duration?: number
  /** Whether to animate height when views have different heights. */
  animateHeight?: boolean
}

/**
 * Wraps keyed views with a direction-aware slide/fade transition.
 * The container also animates its height when views differ in size.
 */
export function ViewSwitch({
  activeKey,
  direction = 'auto',
  duration = 0.35,
  animateHeight = true,
  className,
  style,
  children,
  ...props
}: ViewSwitchProps) {
  const [displayed, setDisplayed] = useState(activeKey)
  // pending: state adjusted during render (React-approved derived-state pattern)
  // This avoids calling setPending inside a useEffect (which is what the rule flags).
  const [pending, setPending] = useState<string | number | null>(null)
  const containerRef = useRef<HTMLDivElement | null>(null)
  const keysOrder = useRef<(string | number)[]>([activeKey])

  // Track seen keys for direction inference — no setState in this effect
  useEffect(() => {
    if (!keysOrder.current.includes(activeKey)) keysOrder.current.push(activeKey)
  }, [activeKey])

  // State adjusted during render: only queue when nothing is already in flight
  if (activeKey !== displayed && activeKey !== pending && pending === null) {
    setPending(activeKey)
  }

  // Capture displayed BEFORE the transition for direction resolution
  // (displayed only changes inside the WASP onComplete, so the layout-effect closure is accurate)
  const prevDisplayed = displayed

  useLayoutEffect(() => {
    if (pending === null) return
    const nextPending = pending
    const container = containerRef.current

    if (!container || prefersReducedMotion()) {
      // Deferred, not synchronous in effect body
      requestAnimationFrame(() => { setDisplayed(nextPending); setPending(null) })
      return
    }

    const incoming = container.querySelector<HTMLElement>('[data-view-incoming]')
    const outgoing = container.querySelector<HTMLElement>('[data-view-outgoing]')
    if (!incoming || !outgoing) {
      requestAnimationFrame(() => { setDisplayed(nextPending); setPending(null) })
      return
    }

    const dir = resolveDirection(direction, prevDisplayed, nextPending, keysOrder.current)
    const axis = dir === 'left' || dir === 'right' ? 'x' : 'y'
    const side = dir === 'left' || dir === 'up' ? 1 : -1

    if (animateHeight) {
      const fromH = outgoing.offsetHeight
      const toH = incoming.offsetHeight
      if (fromH !== toH) {
        animate(container, { height: [`${fromH}px`, `${toH}px`] }, { duration, ease: 'inOut' })
      }
    }

    animate(outgoing, { opacity: [1, 0], [axis]: ['0%', `${side * -20}%`] }, { duration, ease: 'inOut' })
    // setDisplayed/setPending are inside WASP's onComplete callback — called async via rAF,
    // not synchronous in the effect body.
    animate(incoming, { opacity: [0, 1], [axis]: [`${side * 30}%`, '0%'] }, {
      duration, ease: 'inOut',
      onComplete: () => {
        setDisplayed(nextPending)
        setPending(null)
      },
    })
  }, [pending, prevDisplayed, direction, duration, animateHeight])

  return (
    <div
      {...props}
      ref={containerRef}
      data-slot="view-switch"
      className={cn('relative overflow-hidden', className)}
      style={style}
    >
      {pending !== null ? (
        <>
          <div key={String(displayed)} data-view-outgoing className="w-full">
            {filterChildren(children, displayed)}
          </div>
          <div
            key={String(pending)}
            data-view-incoming
            className="absolute inset-x-0 top-0 w-full"
            style={{ opacity: 0 }}
          >
            {filterChildren(children, pending)}
          </div>
        </>
      ) : (
        <div key={String(displayed)} className="w-full">
          {filterChildren(children, displayed)}
        </div>
      )}
    </div>
  )
}

export type ViewProps = { viewKey: string | number; children: ReactNode }
/** A named view inside ViewSwitch. */
export function View({ children }: ViewProps) {
  return <>{children}</>
}

// --- helpers ---

function filterChildren(children: ReactNode, key: string | number): ReactNode {
  const arr = Array.isArray(children) ? children : [children]
  return arr.find((c) => {
    if (c && typeof c === 'object' && 'props' in c) {
      return (c as { props: { viewKey?: string | number } }).props.viewKey === key
    }
    return false
  }) ?? null
}

function resolveDirection(
  dir: ViewSwitchDirection,
  prev: string | number,
  next: string | number,
  order: (string | number)[],
): 'left' | 'right' | 'up' | 'down' {
  if (dir !== 'auto') return dir
  const pi = order.indexOf(prev)
  const ni = order.indexOf(next)
  return ni > pi ? 'left' : 'right'
}
