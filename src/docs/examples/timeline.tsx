'use client'

import { useRef } from 'react'
import { useWasp } from '@/hooks/wefik/use-wasp'
import { timeline, type Timeline } from '@/lib/wefik/wasp'

export default function Ticket() {
  const line = useRef<Timeline>(null)
  const slider = useRef<HTMLInputElement>(null)
  const root = useWasp(() => {
    line.current = timeline({
      defaults: { duration: 0.6 },
      onUpdate: (progress) => {
        if (slider.current) slider.current.value = String(progress)
      },
    })
      .to('.ticket', { y: [60, 0], opacity: [0, 1] })
      .to('.name', { x: [-24, 0], opacity: [0, 1] }, { at: '<0.25' })
      .to('.seat', { scale: [0, 1] }, { at: '-=0.2', ease: 'outBack', stagger: 0.1 })
      .to('.stamp', { scale: [2.4, 1], rotate: [30, -12], opacity: [0, 1] }, { at: '+=0.1', ease: 'strike' })
  })

  return (
    <div ref={root} className="grid w-full max-w-sm gap-6">
      <div className="ticket relative rounded-2xl bg-neutral-100 p-6 dark:bg-neutral-900">
        <p className="name text-xl font-medium">The night train</p>
        <p className="mt-4 flex gap-2">
          {['12A', '12B', '12C'].map((seat) => (
            <span key={seat} className="seat rounded-lg bg-lime-500 px-3 py-1 text-sm font-medium text-lime-950">
              {seat}
            </span>
          ))}
        </p>
        <span className="stamp absolute right-5 bottom-5 rounded-md border-2 border-orange-700 px-2 text-sm font-bold text-orange-700 dark:border-orange-400 dark:text-orange-400">PAID</span>
      </div>
      <input ref={slider} type="range" min={0} max={1} step={0.001} defaultValue={0} aria-label="Playhead" onChange={(event) => line.current?.pause().progress(Number(event.target.value))} />
    </div>
  )
}
