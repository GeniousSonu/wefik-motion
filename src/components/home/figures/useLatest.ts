'use client'

import { useEffect, useRef } from 'react'

/** A value a drawing reads while it runs, kept current without mounting the drawing again. */
export function useLatest<T>(value: T) {
  const ref = useRef(value)
  useEffect(() => {
    ref.current = value
  })
  return ref
}
