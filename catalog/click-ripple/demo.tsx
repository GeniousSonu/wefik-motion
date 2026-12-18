'use client'

import { ClickRipple, type ClickRippleProps } from '@/components/ui/click-ripple'

export default function ClickRippleDemo(props: ClickRippleProps) {
  return (
    <ClickRipple {...props} className="grid h-64 max-h-full w-full max-w-md cursor-pointer place-items-center rounded-2xl border border-neutral-500/30 select-none">
      <p className="pointer-events-none text-sm font-medium tracking-wide text-muted">Click anywhere</p>
    </ClickRipple>
  )
}
