'use client'

import { useWasp } from '@/hooks/wefik/use-wasp'
import { animate, stagger } from '@/lib/wefik/wasp'

export default function Bars() {
  const root = useWasp(() => {
    animate('.bar', { scaleY: [0, 1], backgroundColor: ['#f97316', '#84cc16'] }, { duration: 0.8, ease: 'outBack', stagger: stagger(0.07, { from: 'center' }) })
  })

  return (
    <div ref={root} className="flex h-40 items-end gap-3">
      {[45, 70, 100, 80, 95, 60, 40].map((height, index) => (
        <span key={index} className="bar w-6 origin-bottom rounded-t-md bg-lime-500" style={{ height: `${height}%` }} />
      ))}
    </div>
  )
}
