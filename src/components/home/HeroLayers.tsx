'use client'

import { useEffect, useRef } from 'react'
import { useFinePointer } from '@/hooks/wefik/use-fine-pointer'
import { useMotionSafe } from '@/hooks/wefik/use-motion-safe'

// The logo's three diamonds, drawn large. The back one is faint and the front one is solid.
const layers = [
  { y: 120, opacity: 0.3 },
  { y: 200, opacity: 0.6 },
  { y: 280, opacity: 1 },
]

/** The stack fans open as the pointer crosses the page, the back layer rising and the front one dropping. */
export function HeroLayers({ className = 'w-full max-w-md' }: { className?: string }) {
  const svg = useRef<SVGSVGElement>(null)
  const motionSafe = useMotionSafe()
  const finePointer = useFinePointer()

  useEffect(() => {
    if (!motionSafe || !finePointer) return
    const element = svg.current!
    const follow = (event: PointerEvent) => {
      const across = event.clientX / window.innerWidth - 0.5
      element.style.setProperty('--spread', across.toFixed(2))
    }
    window.addEventListener('pointermove', follow, { passive: true })
    return () => {
      window.removeEventListener('pointermove', follow)
      element.style.removeProperty('--spread')
    }
  }, [motionSafe, finePointer])

  return (
    <svg ref={svg} aria-hidden="true" viewBox="0 0 700 400" className={className}>
      <defs>
        <linearGradient id="hero-layers-gradient" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#84cc16" />
          <stop offset="1" stopColor="#06b6d4" />
        </linearGradient>
      </defs>
      {layers.map((layer, index) => (
        <path
          key={layer.y}
          d={`M350 ${layer.y - 100}L650 ${layer.y} 350 ${layer.y + 100} 50 ${layer.y}z`}
          fill="url(#hero-layers-gradient)"
          opacity={layer.opacity}
          className="transition-transform duration-300 ease-out"
          style={{ transform: `translateY(calc(var(--spread, 0) * ${(index - 1) * 140}px))` }}
        />
      ))}
    </svg>
  )
}
