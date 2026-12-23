'use client'

import { useRef } from 'react'
import { useWasp } from '@/hooks/wefik/use-wasp'
import { animate, type Playable } from '@/lib/wefik/wasp'

const button = 'min-h-11 rounded-full bg-neutral-200 px-4 text-sm dark:bg-neutral-800'

export default function Controls() {
  const motion = useRef<Playable>(null)
  const root = useWasp(() => {
    motion.current = animate('.box', { x: [-90, 90], rotate: [0, 180] }, { duration: 2, ease: 'inOut', repeat: Infinity, yoyo: true })
  })

  return (
    <div ref={root} className="grid justify-items-center gap-8">
      <div className="box size-14 rounded-xl bg-lime-500" />
      <div className="flex flex-wrap justify-center gap-2">
        <button type="button" onClick={() => motion.current?.play()} className={button}>
          Play
        </button>
        <button type="button" onClick={() => motion.current?.pause()} className={button}>
          Pause
        </button>
        <button type="button" onClick={() => motion.current?.reverse()} className={button}>
          Reverse
        </button>
        <button type="button" onClick={() => motion.current?.speed(0.25)} className={button}>
          Slow
        </button>
      </div>
    </div>
  )
}
