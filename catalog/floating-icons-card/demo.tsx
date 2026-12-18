'use client'

import { useLayoutEffect, useRef, useState } from 'react'
import { FloatingIconsCard, type FloatingIconsCardProps } from '@/components/ui/floating-icons-card'

const stroke = { fill: 'none', strokeWidth: 3, strokeLinecap: 'round', strokeLinejoin: 'round' } as const

// Simple original shapes, drawn for this demo.
const icons = [
  <svg key="burst" viewBox="0 0 48 48" width="100%" height="100%" aria-hidden="true">
    {Array.from({ length: 12 }, (_, index) => (
      <line key={index} x1="24" y1="6" x2="24" y2={index % 2 ? 14 : 18} stroke="#f97316" {...stroke} transform={`rotate(${index * 30} 24 24)`} />
    ))}
  </svg>,
  <svg key="rosette" viewBox="0 0 48 48" width="100%" height="100%" aria-hidden="true">
    {Array.from({ length: 6 }, (_, index) => (
      <ellipse key={index} cx="24" cy="14" rx="6" ry="11" stroke="#fafafa" {...stroke} strokeWidth={2.4} transform={`rotate(${index * 60} 24 24)`} />
    ))}
  </svg>,
  <svg key="crystal" viewBox="0 0 48 48" width="100%" height="100%" aria-hidden="true">
    <path d="M24 4 30 18 44 24 30 30 24 44 18 30 4 24 18 18Z" stroke="#2dd4bf" {...stroke} strokeWidth={2.4} />
    <path d="M24 14 27 21 34 24 27 27 24 34 21 27 14 24 21 21Z" stroke="#2dd4bf" {...stroke} strokeWidth={2} opacity="0.6" />
  </svg>,
  <svg key="drop" viewBox="0 0 48 48" width="100%" height="100%" aria-hidden="true">
    <path d="M24 5C34 16 40 23 40 31a16 16 0 0 1-32 0C8 23 14 16 24 5Z" fill="#4f46e5" />
    <circle cx="31" cy="30" r="3" fill="#fafafa" />
  </svg>,
  <svg key="split" viewBox="0 0 48 48" width="100%" height="100%" aria-hidden="true">
    <path d="M36 12A18 18 0 1 0 36 36" stroke="#fafafa" {...stroke} strokeWidth={5} />
    <line x1="24" y1="8" x2="24" y2="40" stroke="#fafafa" {...stroke} strokeWidth={5} />
  </svg>,
  <svg key="ring" viewBox="0 0 48 48" width="100%" height="100%" aria-hidden="true">
    <path d="M41 24A17 17 0 0 0 24 7" stroke="#ef4444" {...stroke} strokeWidth={7} />
    <path d="M24 7A17 17 0 0 0 7 24" stroke="#facc15" {...stroke} strokeWidth={7} />
    <path d="M7 24A17 17 0 0 0 24 41" stroke="#22c55e" {...stroke} strokeWidth={7} />
    <path d="M24 41A17 17 0 0 0 41 24" stroke="#3b82f6" {...stroke} strokeWidth={7} />
  </svg>,
]

export default function FloatingIconsCardDemo(props: Omit<FloatingIconsCardProps, 'icons'>) {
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
        <FloatingIconsCard {...props} icons={icons} />
      </div>
    </div>
  )
}
