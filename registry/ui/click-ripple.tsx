'use client'

import { useRef } from 'react'
import { useMotionSafe } from '@/hooks/wefik/use-motion-safe'
import { cn } from '@/lib/utils'

export type ClickRippleProps = React.ComponentProps<'div'> & {
  /** Diameter the rings grow to, in pixels. */
  size?: number
  /** How long a click animates, in milliseconds. */
  duration?: number
  /** How many rings each click sends out. */
  rings?: number
  /** Any CSS colour. The surrounding text colour when left out. */
  color?: string
}

export function ClickRipple({ size = 120, duration = 700, rings = 2, color, className, style, children, onPointerDown, ...props }: ClickRippleProps) {
  const layer = useRef<HTMLSpanElement>(null)
  const motionSafe = useMotionSafe()

  return (
    <div
      {...props}
      style={{ color, ...style }}
      className={cn('relative isolate overflow-hidden', className)}
      onPointerDown={(event) => {
        onPointerDown?.(event)
        const host = layer.current
        if (!host || !motionSafe || (event.pointerType === 'mouse' && event.button !== 0)) return
        const box = event.currentTarget.getBoundingClientRect()
        for (let index = 0; index < Math.max(1, Math.min(5, Math.round(rings))); index++) {
          const ring = document.createElement('span')
          ring.style.cssText = `position:absolute;left:${event.clientX - box.left}px;top:${event.clientY - box.top}px;width:${size}px;height:${size}px;margin:${-size / 2}px 0 0 ${-size / 2}px;border-radius:50%;border:${index === 0 ? 2 : 1.5}px solid currentColor;pointer-events:none`
          host.appendChild(ring)
          const animation = ring.animate(
            [
              { transform: 'scale(0.05)', opacity: 0.7 },
              { transform: 'scale(1)', opacity: 0 },
            ],
            { duration, delay: index * duration * 0.18, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'backwards' },
          )
          animation.onfinish = () => ring.remove()
        }
      }}
    >
      <span ref={layer} aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10" />
      {children}
    </div>
  )
}
