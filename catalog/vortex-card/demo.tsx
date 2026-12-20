'use client'

import { useLayoutEffect, useRef, useState } from 'react'
import { VortexCard, type VortexCardProps } from '@/components/ui/vortex-card'

export default function VortexCardDemo(props: VortexCardProps) {
  const frame = useRef<HTMLDivElement>(null)
  const card = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(1)

  // A small preview cannot hold the whole card, so it is shrunk to fit its frame. The full page keeps it at full size.
  useLayoutEffect(() => {
    const fit = () => {
      if (!frame.current || !card.current) return
      setScale(Math.min(1, (frame.current.clientHeight - 16) / card.current.offsetHeight, (frame.current.clientWidth - 16) / card.current.offsetWidth))
    }
    fit()
    const observer = new ResizeObserver(fit)
    if (frame.current) observer.observe(frame.current)
    if (card.current) observer.observe(card.current)
    return () => observer.disconnect()
  }, [])

  return (
    <div ref={frame} className="relative h-full min-h-[28rem] w-full overflow-hidden">
      <div ref={card} className="absolute top-1/2 left-1/2" style={{ translate: '-50% -50%', scale, transformOrigin: 'center' }}>
        <VortexCard {...props} />
      </div>
    </div>
  )
}
