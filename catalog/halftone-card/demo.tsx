'use client'

import { useLayoutEffect, useRef, useState } from 'react'
import { HalftoneCard, type HalftoneCardProps } from '@/components/ui/halftone-card'

type Props = Omit<HalftoneCardProps, 'image'> & { cardTitle?: string; cardSubtitle?: string; cardIndex?: string }

export default function HalftoneCardDemo({ cardTitle, cardSubtitle, cardIndex, ...props }: Props) {
  const frame = useRef<HTMLDivElement>(null)
  const card = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(1)

  // A small card preview cannot hold the whole card, so it is shrunk to fit its frame. The full page keeps it at full size.
  useLayoutEffect(() => {
    const fit = () => {
      if (!frame.current || !card.current) return
      setScale(Math.min(1, (frame.current.clientHeight - 16) / card.current.offsetHeight))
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
        <HalftoneCard {...props} title={cardTitle} subtitle={cardSubtitle} index={cardIndex} image="/images/flowers/gerbera.webp" alt="A gerbera daisy" />
      </div>
    </div>
  )
}
