'use client'

import { useWasp } from '@/hooks/wefik/use-wasp'
import { animate, stagger } from '@/lib/wefik/wasp'

export default function ManyDots() {
  const root = useWasp(() => {
    // One call for all of them, and only transform and opacity, so the browser never has to lay the page out again.
    animate('.dot', { scale: [0.3, 1], opacity: [0.3, 1] }, { duration: 0.9, ease: 'inOutSine', repeat: Infinity, yoyo: true, stagger: stagger(0.04, { from: 'center', columns: 14 }) })
  })

  return (
    <div ref={root} className="grid grid-cols-[repeat(14,minmax(0,1fr))] gap-2">
      {Array.from({ length: 98 }, (_, index) => (
        <span key={index} className="dot size-3 rounded-full bg-lime-500" />
      ))}
    </div>
  )
}
