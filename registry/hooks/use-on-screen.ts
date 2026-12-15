'use client'

import { useEffect, useState, type RefObject } from 'react'

/** True while the element is in the viewport. Where that cannot be known, it counts as visible. */
export function useOnScreen(ref: RefObject<Element | null>): boolean {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const element = ref.current
    if (!element) return
    if (typeof IntersectionObserver === 'undefined') {
      queueMicrotask(() => setVisible(true))
      return
    }
    const observer = new IntersectionObserver((entries) => setVisible(entries[entries.length - 1].isIntersecting))
    observer.observe(element)
    return () => observer.disconnect()
  }, [ref])

  return visible
}
