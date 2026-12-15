'use client'

import { CursorSpotlight, type CursorSpotlightProps } from '@/components/ui/cursor-spotlight'

export default function CursorSpotlightDemo(props: CursorSpotlightProps) {
  return (
    <CursorSpotlight {...props} className="grid h-64 w-full max-w-md place-items-center rounded-2xl border border-neutral-500/30">
      <p className="text-lg font-medium">Move your mouse here</p>
    </CursorSpotlight>
  )
}
