'use client'

import { useState } from 'react'
import { examples } from '@/docs/examples'
import { Icon } from '../icons'
import { PreviewBoundary } from '../PreviewBoundary'

/** An example from a guide, running. The code beside it is read from the same file. */
export function LiveExample({ name }: { name: string }) {
  const [run, setRun] = useState(0)
  const Example = examples[name]
  return (
    <div role="group" aria-label="Live result" data-preview className="@container relative grid min-h-80 grid-cols-[minmax(0,1fr)] place-items-center overflow-hidden rounded-md border border-border bg-code px-5 py-14">
      <PreviewBoundary key={run}>
        <Example />
      </PreviewBoundary>
      <button type="button" onClick={() => setRun(run + 1)} className="absolute top-2 right-2 inline-flex min-h-9 items-center gap-1.5 rounded-md px-2.5 text-xs text-muted transition-colors hover:bg-raised hover:text-fg">
        <Icon name="replay" className="size-3.5" />
        Replay
      </button>
    </div>
  )
}
