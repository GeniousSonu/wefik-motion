'use client'

import { ClickConfetti, type ClickConfettiProps } from '@/components/ui/click-confetti'

export default function ClickConfettiDemo(props: ClickConfettiProps) {
  return (
    <ClickConfetti {...props} className="grid h-64 max-h-full w-full max-w-md cursor-pointer place-items-center rounded-2xl border border-neutral-500/30 select-none">
      <p className="pointer-events-none text-sm font-medium tracking-wide text-muted">Click anywhere</p>
    </ClickConfetti>
  )
}
