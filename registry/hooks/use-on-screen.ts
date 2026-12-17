'use client'

import { useEffect, useState, type RefObject } from 'react'

export interface OnScreenOptions {
  /** Grows or shrinks the viewport, as CSS margins ("400px 0px"). A positive value reports the element as on screen before it scrolls in. */
  margin?: string
  /** Count the element as off screen while the tab is hidden. */
  pauseWhenHidden?: boolean
}

/** True while the element is in the viewport. Where that cannot be known, it counts as visible. */
export function useOnScreen(ref: RefObject<Element | null>, { margin, pauseWhenHidden = false }: OnScreenOptions = {}): boolean {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const element = ref.current
    if (!element) return
    if (typeof IntersectionObserver === 'undefined') {
      queueMicrotask(() => setVisible(true))
      return
    }
    let inView = false
    let tabShown = !pauseWhenHidden || !document.hidden
    const sync = () => setVisible(inView && tabShown)
    const observer = new IntersectionObserver(
      (entries) => {
        inView = entries[entries.length - 1].isIntersecting
        sync()
      },
      margin ? { rootMargin: margin } : undefined,
    )
    observer.observe(element)
    const onVisibility = () => {
      tabShown = !document.hidden
      sync()
    }
    if (pauseWhenHidden) document.addEventListener('visibilitychange', onVisibility)
    return () => {
      observer.disconnect()
      if (pauseWhenHidden) document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [ref, margin, pauseWhenHidden])

  return visible
}

/**
 * Turns true once the element comes within `margin` of the viewport, and stays true.
 * For mounting a heavy preview early enough to be ready, then leaving it mounted: the part itself pauses off screen.
 */
export function useNearOnce(ref: RefObject<Element | null>, margin = '500px 0px'): boolean {
  const [near, setNear] = useState(false)

  useEffect(() => {
    const element = ref.current
    if (!element || near) return
    if (typeof IntersectionObserver === 'undefined') {
      queueMicrotask(() => setNear(true))
      return
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return
        setNear(true)
        observer.disconnect()
      },
      { rootMargin: margin },
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [ref, margin, near])

  return near
}
