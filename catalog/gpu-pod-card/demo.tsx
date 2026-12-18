'use client'

import { useLayoutEffect, useRef, useState } from 'react'
import { GpuPodCard, type GpuPodCardProps } from '@/components/ui/gpu-pod-card'

export default function GpuPodCardDemo(props: GpuPodCardProps) {
  const frame = useRef<HTMLDivElement>(null)
  const card = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(1)

  // A small card preview cannot hold the whole card, so it is shrunk to fit its frame. The full page keeps it at full size.
  useLayoutEffect(() => {
    const fit = () => {
      if (!frame.current || !card.current) return
      const room = frame.current.clientHeight - 16
      setScale(Math.min(1, room / card.current.offsetHeight))
    }
    fit()
    const observer = new ResizeObserver(fit)
    if (frame.current) observer.observe(frame.current)
    if (card.current) observer.observe(card.current)
    return () => observer.disconnect()
  }, [])

  return (
    <div ref={frame} className="relative h-full w-full overflow-hidden">
      <div ref={card} className="absolute top-1/2 left-1/2" style={{ translate: '-50% -50%', scale, transformOrigin: 'center' }}>
        <GpuPodCard {...props} />
      </div>
    </div>
  )
}
