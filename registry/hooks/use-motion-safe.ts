'use client'

import { useMediaQuery } from '@/hooks/wefik/use-media-query'

/** False on the server and when the user asks for reduced motion. */
export function useMotionSafe(): boolean {
  return !useMediaQuery('(prefers-reduced-motion: reduce)', true)
}
