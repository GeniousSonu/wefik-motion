'use client'

import { DotGrid, type DotGridProps } from '@/components/ui/dot-grid'

export default function DotGridDemo(props: DotGridProps) {
  return (
    <DotGrid {...props} className="grid h-full w-full place-items-center bg-neutral-950 dark:bg-neutral-950">
      <div className="pointer-events-none space-y-3 text-center">
        <p className="text-xs tracking-[0.3em] text-neutral-600 dark:text-neutral-400 uppercase">Open source</p>
        <h2 className="font-display text-5xl font-bold text-white leading-tight">
          Simple tools<br />that last
        </h2>
        <p className="mt-4 text-neutral-600 dark:text-neutral-400 text-lg max-w-xs mx-auto">
          Minimal footprint, long shelf life.
        </p>
      </div>
    </DotGrid>
  )
}
