'use client'

import { useEffect, useLayoutEffect, useRef, type DependencyList, type RefObject } from 'react'
import { flushSync } from 'react-dom'
import { scope } from '@/lib/wefik/wasp'
import { pageTransition as transition, type PageTransitionOptions } from '@/lib/wefik/wasp-page'

// Before paint in the browser, so nothing is seen in its finished place first; quiet on the server.
const useBeforePaint = typeof window === 'undefined' ? useEffect : useLayoutEffect

/**
 * Runs WASP code for one component. Put the returned ref on the outer element: selectors inside `setup` look only
 * within it, and everything is stopped and put back when the component leaves or a dependency changes.
 *
 *     const root = useWasp<HTMLDivElement>(() => {
 *       enter('.card', 'rise', { stagger: 0.08 })
 *     })
 */
export function useWasp<Root extends Element = HTMLDivElement>(setup: (root: Root) => void | (() => void), deps: DependencyList = []): RefObject<Root | null> {
  const root = useRef<Root>(null)
  useBeforePaint(() => {
    const element = root.current
    if (!element) return
    return scope(() => setup(element), element).revert
    // The caller lists what `setup` depends on, as with useEffect.
  }, deps)
  return root
}

/** pageTransition for React: `update` sets state or pushes a route, and the new view is drawn before the picture of it is taken. */
export const pageTransition = (update: () => void | Promise<void>, options?: PageTransitionOptions) => transition(update, { flush: flushSync, ...options })
