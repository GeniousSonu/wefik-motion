'use client'

import { useRef } from 'react'
import { useMotionSafe } from '@/hooks/wefik/use-motion-safe'
import { cn } from '@/lib/utils'

export type ClickBurstProps = React.ComponentProps<'div'> & {
  /** How far the sparks fly, in pixels. */
  size?: number
  /** How long a click animates, in milliseconds. */
  duration?: number
  /** How many sparks fly out. */
  count?: number
  /** Any CSS colour. The surrounding text colour when left out. */
  color?: string
}

export function ClickBurst({ size = 80, duration = 600, count = 10, color, className, style, children, onPointerDown, ...props }: ClickBurstProps) {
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
        const total = Math.max(3, Math.min(24, Math.round(count)))
        // A turn of random start makes every click look different.
        const offset = Math.random() * 360
        for (let index = 0; index < total; index++) {
          const angle = offset + (360 / total) * index
          const length = 8 + Math.random() * 8
          const spark = document.createElement('span')
          spark.style.cssText = `position:absolute;left:${event.clientX - box.left}px;top:${event.clientY - box.top}px;width:2px;height:${length}px;margin:${-length / 2}px 0 0 -1px;border-radius:2px;background:currentColor;pointer-events:none`
          host.appendChild(spark)
          const animation = spark.animate(
            [
              { transform: `rotate(${angle}deg) translateY(${-size * 0.25}px) scaleY(1)`, opacity: 1 },
              { transform: `rotate(${angle}deg) translateY(${-size}px) scaleY(0.2)`, opacity: 0 },
            ],
            { duration, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' },
          )
          animation.onfinish = () => spark.remove()
        }
      }}
    >
      <span ref={layer} aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10" />
      {children}
    </div>
  )
}
