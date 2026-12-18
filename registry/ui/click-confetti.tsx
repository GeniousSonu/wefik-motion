'use client'

import { useRef } from 'react'
import { useMotionSafe } from '@/hooks/wefik/use-motion-safe'
import { cn } from '@/lib/utils'

export type ClickConfettiProps = React.ComponentProps<'div'> & {
  /** Size of each piece in pixels. */
  size?: number
  /** How long a click animates, in milliseconds. */
  duration?: number
  /** How many pieces each click throws. */
  count?: number
  /** One CSS colour for every piece. A bright mix when left out. */
  color?: string
}

const palette = ['#f43f5e', '#f59e0b', '#10b981', '#38bdf8', '#a78bfa', '#f472b6']

export function ClickConfetti({ size = 8, duration = 1200, count = 24, color, className, style, children, onPointerDown, ...props }: ClickConfettiProps) {
  const layer = useRef<HTMLSpanElement>(null)
  const motionSafe = useMotionSafe()

  return (
    <div
      {...props}
      style={style}
      className={cn('relative isolate overflow-hidden', className)}
      onPointerDown={(event) => {
        onPointerDown?.(event)
        const host = layer.current
        if (!host || !motionSafe || (event.pointerType === 'mouse' && event.button !== 0)) return
        const box = event.currentTarget.getBoundingClientRect()
        const total = Math.max(4, Math.min(60, Math.round(count)))
        for (let index = 0; index < total; index++) {
          const piece = document.createElement('span')
          const wide = Math.random() > 0.5
          piece.style.cssText = `position:absolute;left:${event.clientX - box.left}px;top:${event.clientY - box.top}px;width:${wide ? size : size * 0.5}px;height:${wide ? size * 0.5 : size}px;margin:${-size / 2}px 0 0 ${-size / 2}px;border-radius:${Math.random() > 0.7 ? '50%' : '1px'};background:${color || palette[index % palette.length]};pointer-events:none`
          host.appendChild(piece)
          // Up and out fast, then gravity takes over: three stops are enough to read as a throw.
          const angle = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.1
          const power = 70 + Math.random() * 110
          const x = Math.cos(angle) * power
          const y = Math.sin(angle) * power
          const spin = (Math.random() - 0.5) * 900
          const animation = piece.animate(
            [
              { transform: 'translate(0, 0) rotate(0deg)', opacity: 1, offset: 0, easing: 'cubic-bezier(0.1, 0.7, 0.3, 1)' },
              { transform: `translate(${x}px, ${y}px) rotate(${spin / 2}deg)`, opacity: 1, offset: 0.4, easing: 'cubic-bezier(0.5, 0, 0.9, 0.6)' },
              { transform: `translate(${x * 1.3}px, ${y + 150 + Math.random() * 60}px) rotate(${spin}deg)`, opacity: 0, offset: 1 },
            ],
            { duration: duration * (0.8 + Math.random() * 0.4) },
          )
          animation.onfinish = () => piece.remove()
        }
      }}
    >
      <span ref={layer} aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10" />
      {children}
    </div>
  )
}
