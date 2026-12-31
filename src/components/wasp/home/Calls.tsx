'use client'

import { useRef } from 'react'
import { useWasp } from '@/hooks/wefik/use-wasp'
import { scope } from '@/lib/wefik/wasp'
import { inView } from '@/lib/wefik/wasp-scroll'
import * as calls from './calls'

export type CallName = keyof typeof calls

/** Runs one of the calls in its stage when the stage is first seen, and again when asked. */
export function Stage({ name, action, label, children }: { name: CallName; /** What the button says; without one, the stage is used directly. */ action?: string; label: string; children: React.ReactNode }) {
  const again = useRef(() => {})
  const root = useWasp<HTMLDivElement>((stage) => {
    if (name === 'shuffle') {
      again.current = () => calls.shuffle(stage.querySelector('.list')!)
      return
    }
    let live = scope(() => {}, stage)
    again.current = () => {
      live.revert()
      live = scope(() => void calls[name](), stage)
    }
    // Scrolling and dragging wait for a hand, so they are ready from the start.
    if (name === 'scrub' || name === 'flick') again.current()
    else inView(stage, () => again.current(), { amount: 0.6 })
    return () => live.revert()
  })
  return (
    <div className="relative">
      <div ref={root} data-call={name} role="group" aria-label={label} className="wasp-call h-56 overflow-hidden rounded-2xl bg-surface">
        {children}
      </div>
      {action && (
        <button type="button" onClick={() => again.current()} className="absolute right-2 bottom-2 min-h-11 rounded-lg border border-border bg-bg px-3 text-sm font-medium transition-colors hover:border-muted md:min-h-9">
          {action}
        </button>
      )}
    </div>
  )
}
