'use client'

import { useEffect, useMemo, useState, useSyncExternalStore, type RefObject } from 'react'
import { useMediaQuery } from '@/hooks/wefik/use-media-query'
import { useOnScreen } from '@/hooks/wefik/use-on-screen'
import { acquireRefractor, glassMap, MAX_REFRACT_SIZE, supportsRefraction } from '@/lib/wefik/glass'

export interface RefractionOptions {
  /** Corner radius in pixels. */
  radius: number
  bevel?: number
  refraction?: number
  /** False keeps the part as plain glass without measuring anything. */
  enabled?: boolean
}

/** How long a size must hold still before its map is built, so animating a size never rebuilds it. */
const SETTLE_MS = 100 + 20

const never = () => () => {}

/**
 * The displacement map for a small glass part, or null when it should stay plain glass:
 * on the server, in browsers without url() backdrop filters, under reduced transparency, off screen,
 * at zero or oversize dimensions, or once the page's refraction budget is spent.
 */
export function useRefraction(ref: RefObject<HTMLElement | null>, { radius, bevel, refraction, enabled = true }: RefractionOptions) {
  const supported = useSyncExternalStore(
    never,
    () => supportsRefraction(navigator.userAgent),
    () => false,
  )
  const solid = useMediaQuery('(prefers-reduced-transparency: reduce)')
  const visible = useOnScreen(ref, { pauseWhenHidden: true })
  const allowed = enabled && supported && !solid && visible
  const [size, setSize] = useState<{ width: number; height: number } | null>(null)
  const [held, setHeld] = useState(false)

  useEffect(() => {
    const node = ref.current
    if (!node || !allowed) return
    let timer: ReturnType<typeof setTimeout> | undefined
    const measure = () => {
      const { width, height } = node.getBoundingClientRect()
      setSize((previous) => (previous && previous.width === width && previous.height === height ? previous : { width, height }))
    }
    const observer = new ResizeObserver(() => {
      clearTimeout(timer)
      timer = setTimeout(measure, SETTLE_MS)
    })
    observer.observe(node)
    measure()
    return () => {
      clearTimeout(timer)
      observer.disconnect()
    }
  }, [ref, allowed])

  const usable = allowed && !!size && size.width > 0 && size.height > 0 && Math.max(size.width, size.height) <= MAX_REFRACT_SIZE

  useEffect(() => {
    if (!usable) return
    const release = acquireRefractor()
    if (!release) return
    let live = true
    queueMicrotask(() => live && setHeld(true))
    return () => {
      live = false
      release()
      setHeld(false)
    }
  }, [usable])

  return useMemo(
    () => (usable && held && size ? glassMap({ width: size.width, height: size.height, radius, bevel, refraction }) : null),
    [usable, held, size, radius, bevel, refraction],
  )
}
