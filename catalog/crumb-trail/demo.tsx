'use client'

import { CrumbTrail, type CrumbTrailProps } from '@/components/ui/crumb-trail'
import { useState } from 'react'

const deep = [
  { label: 'Home', href: '#' },
  { label: 'Collections', href: '#' },
  { label: 'European Art', href: '#' },
  { label: 'Dutch Masters', href: '#' },
  { label: 'Still Life' },
]

const shallow = [
  { label: 'Home', href: '#' },
  { label: 'Recipes', href: '#' },
  { label: 'Shortbread' },
]

export default function CrumbTrailDemo({ keepEnds = 1, ...props }: Partial<CrumbTrailProps>) {
  const [width, setWidth] = useState(560)

  return (
    <div className="mx-auto flex w-full max-w-2xl min-w-0 flex-col gap-8 p-6 sm:p-8">
      <div className="min-w-0">
        <div className="text-xs font-semibold opacity-75 mb-4 uppercase tracking-widest">Drag to resize and watch middle items collapse</div>
        <div
          className="rounded-xl border border-neutral-200 dark:border-neutral-700 p-4 overflow-hidden"
          style={{ width, maxWidth: '100%', resize: 'horizontal' }}
        >
          <CrumbTrail {...props} keepEnds={keepEnds} items={deep} />
        </div>
        <input
          type="range"
          min={160}
          max={600}
          value={width}
          onChange={(e) => setWidth(Number(e.target.value))}
          className="mt-3 w-full accent-neutral-600"
          aria-label="Container width"
        />
        <div className="text-xs opacity-75 mt-1 text-right">{width}px</div>
      </div>
      <div>
        <div className="text-xs font-semibold opacity-75 mb-2 uppercase tracking-widest">Short path (always full)</div>
        <CrumbTrail {...props} keepEnds={keepEnds} items={shallow} />
      </div>
    </div>
  )
}
