'use client'

import { useEffect, useState } from 'react'
import { useWasp } from '@/hooks/wefik/use-wasp'
import { animate, configure } from '@/lib/wefik/wasp'

export default function MotionSwitch() {
  const [still, setStill] = useState(false)

  // For the whole page, so it is put back when this leaves.
  useEffect(() => {
    configure({ motion: still ? 'off' : 'auto' })
    return () => configure({ motion: 'auto' })
  }, [still])

  const root = useWasp(() => {
    configure({ motion: still ? 'off' : 'auto' })
    animate('.leaf', { rotate: [-12, 12] }, { duration: 1.4, ease: 'inOutSine', repeat: Infinity, yoyo: true })
  }, [still])

  return (
    <div ref={root} className="grid justify-items-center gap-6">
      <div className="leaf size-24 origin-bottom rounded-tl-full rounded-br-full bg-lime-500" />
      <label className="flex min-h-11 items-center gap-3">
        <input type="checkbox" checked={still} onChange={(event) => setStill(event.target.checked)} className="size-5" />
        Keep things still
      </label>
    </div>
  )
}
