'use client'

import { useMediaQuery } from '@/hooks/wefik/use-media-query'

/** True for mouse and trackpad users; false for touch and on the server. */
export function useFinePointer(): boolean {
  return useMediaQuery('(hover: hover) and (pointer: fine)')
}
