'use client'

import { useRef, useState } from 'react'
import { useWasp } from '@/hooks/wefik/use-wasp'
import { animate, onFrame, prefersReducedMotion } from '@/lib/wefik/wasp'
import { budget, type BudgetLevel } from '@/lib/wefik/wasp-budget'

const says = { full: 'Crumbs drift', half: 'Crumbs drift, drawn half as often', rest: 'Crumbs rest', still: 'Everything rests, as your system asks' }

export default function Oven() {
  const [level, setLevel] = useState<BudgetLevel | 'still'>('full')
  const [busy, setBusy] = useState(false)
  const work = useRef(0)
  const root = useWasp(() => {
    if (prefersReducedMotion()) return setLevel('still')
    budget({ onChange: setLevel })
    animate('.crumb', { y: [-14, 14], rotate: [-40, 40] }, { duration: 1.4, ease: 'inOutSine', repeat: Infinity, yoyo: true, stagger: 0.09, decorative: true })
    animate('.loaf', { x: ['0cqw', '78cqw'] }, { duration: 2, ease: 'inOut', repeat: Infinity, yoyo: true })
    // Stands in for a page with too much to do.
    onFrame(() => {
      for (const end = performance.now() + work.current; performance.now() < end; );
    })
  })

  return (
    <div ref={root} className="@container w-full max-w-md space-y-5 text-neutral-900 dark:text-neutral-100">
      <div aria-hidden="true" className="flex h-16 items-center justify-between">
        {Array.from({ length: 12 }, (_, index) => (
          <span key={index} className="crumb size-3 rounded-sm bg-amber-500" />
        ))}
      </div>
      <div aria-hidden="true" className="rounded-full bg-neutral-200 dark:bg-neutral-800">
        <div className="loaf h-10 w-[22cqw] rounded-full bg-amber-700 dark:bg-amber-300" />
      </div>
      <div className="flex flex-wrap items-center gap-4">
        <button
          type="button"
          aria-pressed={busy}
          disabled={level === 'still'}
          className="min-h-11 rounded-lg bg-neutral-900 px-4 text-sm font-medium text-white disabled:opacity-50 dark:bg-neutral-100 dark:text-neutral-900"
          onClick={() => {
            work.current = busy ? 0 : 25
            setBusy(!busy)
          }}
        >
          {busy ? 'Let the page rest' : 'Keep the page busy'}
        </button>
        <p role="status" className="text-sm">
          {says[level]}
        </p>
      </div>
    </div>
  )
}
