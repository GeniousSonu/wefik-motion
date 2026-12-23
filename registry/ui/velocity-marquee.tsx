'use client'

import { type ReactNode, useRef } from 'react'
import { useWasp } from '@/hooks/wefik/use-wasp'
import { onScroll } from '@/lib/wefik/wasp-scroll'
import { onFrame } from '@/lib/wefik/wasp'
import { cn } from '@/lib/utils'

export type VelocityMarqueeProps = Omit<React.HTMLAttributes<HTMLDivElement>, 'children'> & {
  /** Items to repeat. */
  children: ReactNode
  /** Base speed in pixels per second when scroll velocity is zero. */
  baseSpeed?: number
  /** How much scroll velocity multiplies the speed. */
  velocityFactor?: number
  /** Direction: left (default) or right. */
  direction?: 'left' | 'right'
  /** Number of copies of the children to tile. */
  copies?: number
}

/**
 * A marquee whose speed and skew react to how fast the page is scrolled.
 * Scrolling down speeds it up; scrolling back slows or reverses it.
 */
export function VelocityMarquee({
  children,
  baseSpeed = 60,
  velocityFactor = 0.08,
  direction = 'left',
  copies = 4,
  className,
  style,
  ...props
}: VelocityMarqueeProps) {
  const trackRef = useRef<HTMLDivElement>(null)
  const posRef = useRef(0)
  const skewRef = useRef(0)

  const root = useWasp<HTMLDivElement>(
    (el) => {
      let velocity = 0

      const scrollStop = onScroll({
        trigger: el,
        start: 'top bottom',
        end: 'bottom top',
        onUpdate(state) {
          velocity = state.velocity
        },
      })

      // ponytail: single frame loop for the marquee, stopped when scroll trigger removes itself
      const frameStop = onFrame((delta) => {
        const track = trackRef.current
        if (!track) return

        const speed = baseSpeed + velocity * velocityFactor * (direction === 'left' ? 1 : -1)
        const sign = direction === 'left' ? -1 : 1
        const tileWidth = track.scrollWidth / copies

        posRef.current += sign * speed * delta
        // Wrap so the loop is seamless
        posRef.current = ((posRef.current % tileWidth) + tileWidth) % tileWidth
        if (direction === 'left') posRef.current = tileWidth - posRef.current

        const targetSkew = Math.max(-8, Math.min(8, velocity * velocityFactor * 0.3))
        skewRef.current += (targetSkew - skewRef.current) * Math.min(1, delta * 5)

        track.style.transform = `translateX(${direction === 'left' ? -posRef.current : posRef.current}px) skewX(${skewRef.current}deg)`
      })

      return () => {
        scrollStop.stop()
        frameStop()
      }
    },
    [baseSpeed, velocityFactor, direction, copies],
  )

  return (
    <div
      {...props}
      ref={root}
      data-slot="velocity-marquee"
      className={cn('overflow-hidden', className)}
      style={style}
    >
      <div
        ref={trackRef}
        className="flex will-change-transform"
        style={{ width: 'max-content' }}
        aria-hidden="true"
      >
        {Array.from({ length: copies }, (_, i) => (
          <div key={i} className="flex shrink-0 items-center">
            {children}
          </div>
        ))}
      </div>
    </div>
  )
}
