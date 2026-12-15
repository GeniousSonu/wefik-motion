'use client'

import { useEffect, useRef } from 'react'
import { useFinePointer } from '@/hooks/wefik/use-fine-pointer'
import { useMotionSafe } from '@/hooks/wefik/use-motion-safe'

// The logo's ball and trail, drawn large: each circle grows, firms up and sits further right.
const balls = [
  { x: 60, r: 20, opacity: 0.15 },
  { x: 150, r: 34, opacity: 0.3 },
  { x: 260, r: 52, opacity: 0.5 },
  { x: 395, r: 76, opacity: 0.75 },
  { x: 580, r: 106, opacity: 1 },
]

/** The trail stretches out as the pointer crosses the page, so it feels like the ball is being pulled. */
export function HeroTrail({ className = 'w-full max-w-md' }: { className?: string }) {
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
    <svg ref={svg} aria-hidden="true" viewBox="0 0 700 220" fill="currentColor" className={`text-accent ${className}`}>
      {balls.map((ball, index) => (
        <circle
          key={ball.x}
          cx={ball.x}
          cy="110"
          r={ball.r}
          opacity={ball.opacity}
          className="transition-transform duration-300 ease-out"
          style={{ transform: `translateX(calc(var(--spread, 0) * ${(index - 2) * 90}px))` }}
        />
      ))}
    </svg>
  )
}
