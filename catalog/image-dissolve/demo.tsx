'use client'

import { useState } from 'react'
import { ImageDissolve, type ImageDissolveProps } from '@/components/ui/image-dissolve'

type Props = Pick<ImageDissolveProps, 'progress' | 'grain'> & { scrub?: boolean }

const picture = { from: '/demo/1.svg', to: '/demo/2.svg', alt: 'A cyan mountain on violet' }

export default function ImageDissolveDemo({ scrub = true, progress = 0.5, grain }: Props) {
  const [scrolled, setScrolled] = useState(0)
  const amount = scrub ? scrolled : progress

  const dissolve = <ImageDissolve {...picture} progress={amount} grain={grain} className="w-full rounded-2xl" />
  const readout = (
    <p data-testid="dissolve-amount" className="mt-3 text-center text-xs tabular-nums text-neutral-500">
      {Math.round(amount * 100)}%
    </p>
  )

  if (!scrub) {
    return (
      <div className="w-full max-w-md">
        {dissolve}
        {readout}
      </div>
    )
  }

  // The component follows the page's scrolling. Here the box has a scroll of its own, so the demo can show it.
  return (
    <div className="w-full max-w-md">
      <div
        role="region"
        aria-label="Scroll to dissolve"
        tabIndex={0}
        onScroll={(event) => {
          const box = event.currentTarget
          const room = box.scrollHeight - box.clientHeight
          setScrolled(room > 0 ? Math.min(1, Math.max(0, box.scrollTop / room)) : 0)
        }}
        className="h-72 overflow-y-auto rounded-2xl border border-neutral-500/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500"
      >
        <div className="h-[900px]">
          <div className="sticky top-0 p-3">
            {dissolve}
            <p className="mt-2 text-center text-xs text-neutral-500">Scroll this box ↓</p>
          </div>
        </div>
      </div>
      {readout}
    </div>
  )
}
