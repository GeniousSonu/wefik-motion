'use client'

import { useEffect, useRef, useState } from 'react'
import { useWasp } from '@/hooks/wefik/use-wasp'
import { animate, timeline } from '@/lib/wefik/wasp'

export default function Kettle() {
  const [run, setRun] = useState(0)
  const close = useRef<(() => void) | null>(null)
  useEffect(() => () => close.current?.(), [])

  const root = useWasp(() => {
    timeline()
      .to('.kettle', { y: [-90, 0], rotate: [-14, 0] }, { duration: 1.1, ease: 'outBounce' })
      .to('.cup', { x: [120, 0], opacity: [0, 1] }, { duration: 0.7, stagger: 0.12, at: '-=0.5' })
    animate('.steam', { y: [0, -26], opacity: [0.9, 0] }, { duration: 1.6, ease: 'out', stagger: 0.4, repeat: Infinity })
  }, [run])

  return (
    <div ref={root} className="grid w-full max-w-sm justify-items-center gap-8 overflow-hidden pt-10">
      <div aria-hidden="true" className="flex items-end gap-4">
        <div className="kettle relative h-24 w-28 rounded-t-full rounded-b-2xl bg-teal-700 dark:bg-teal-400">
          {[0, 1, 2].map((each) => (
            <span key={each} className="steam absolute -top-4 size-3 rounded-full bg-neutral-400" style={{ left: `${30 + each * 16}%` }} />
          ))}
        </div>
        {[0, 1, 2].map((each) => (
          <div key={each} className="cup h-10 w-9 rounded-b-xl bg-amber-500" />
        ))}
      </div>
      <button
        type="button"
        className="min-h-11 rounded-lg bg-neutral-900 px-4 text-sm font-medium text-white dark:bg-neutral-100 dark:text-neutral-900"
        onClick={async () => {
          const { timeMachine } = await import('@/lib/wefik/wasp-time')
          close.current = timeMachine()
          // Made again, so that the Time Machine knows them.
          setRun(run + 1)
        }}
      >
        Open the Time Machine
      </button>
    </div>
  )
}
